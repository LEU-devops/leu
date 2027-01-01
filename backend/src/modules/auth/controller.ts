import { and, eq, inArray, isNull, sql } from "drizzle-orm";
import { organization_positions, organizations, users } from "../../db/schema";
import { db, first, isUniqueViolation } from "../../services/db";
import { User, UserPayload } from "../../types/users";
import { MAX_COURSE_LENGTH, normalizeCourse } from "../../utils/courses";
import { hashPassword, verifyPassword } from "../../utils/passwords";
import { managesIdentityOf, managesMembersOf } from "../organizations/permissions";
import { siteCode } from "../site/view";

export interface RegisterUserInput extends UpdateProfileInput {
  email?: unknown;
  password?: unknown;
}

export interface UpdateProfileInput {
  nickname?: unknown;
  fullName?: unknown;
  ra?: unknown;
  cpf?: unknown;
  course?: unknown;
}

export class ValidationError extends Error {
  name = "Validation Error";
}

export class ConflictError extends Error {
  name = "Conflict Error";
}

/** The token is valid but its user no longer exists. */
export class UnauthorizedError extends Error {
  name = "Unauthorized Error";
}

export function onlyDigits(value: string): string {
  return value.replace(/\D/g, "");
}

function normalizeOptionalText(value: unknown): string | null {
  if (value === undefined || value === null) return null;
  if (typeof value !== "string")
    throw new ValidationError("Field must be a string");
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function normalizeRa(value: unknown): string | null {
  const text = normalizeOptionalText(value);
  if (text === null) return null;
  const digits = onlyDigits(text);
  if (!/^\d{6}$/.test(digits))
    throw new ValidationError("RA must have exactly 6 digits");
  return digits;
}

function normalizeCpf(value: unknown): string | null {
  const text = normalizeOptionalText(value);
  if (text === null) return null;
  const digits = onlyDigits(text);
  if (!/^\d{11}$/.test(digits))
    throw new ValidationError("CPF must have exactly 11 digits");
  return digits;
}

export function normalizeNickname(value: unknown): string {
  if (typeof value !== "string" || value.trim().length === 0)
    throw new ValidationError("nickname is required");
  const nickname = value.trim();
  if (nickname.length > 60)
    throw new ValidationError("nickname must have at most 60 characters");
  return nickname;
}

export function normalizeCourseInput(value: unknown): string | null {
  const text = normalizeOptionalText(value);
  if (text === null) return null;
  const course = normalizeCourse(text);
  if (course.length > MAX_COURSE_LENGTH)
    throw new ValidationError(`course must have at most ${MAX_COURSE_LENGTH} characters`);
  return course || null;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeEmail(value: unknown): string {
  const email = typeof value === "string" ? value.trim().toLowerCase() : "";
  if (!EMAIL.test(email) || email.length > 255)
    throw new ValidationError("email must be a valid e-mail");
  return email;
}

const MIN_PASSWORD_LENGTH = 8;
/** bcrypt ignores everything after this. */
const MAX_PASSWORD_BYTES = 72;

export function validatePassword(value: unknown): string {
  if (typeof value !== "string" || value.length < MIN_PASSWORD_LENGTH)
    throw new ValidationError(`password must have at least ${MIN_PASSWORD_LENGTH} characters`);
  if (Buffer.byteLength(value) > MAX_PASSWORD_BYTES)
    throw new ValidationError(`password must have at most ${MAX_PASSWORD_BYTES} bytes`);
  return value;
}

/** E-mails are compared ignoring case: older accounts may have been saved with capitals. */
async function findUser(email: string): Promise<User | undefined> {
  return first(db.select().from(users).where(sql`lower(${users.email}) = ${email.trim().toLowerCase()}`));
}

/** Creates the account and returns its e-mail as stored. */
export async function registerUser(input: RegisterUserInput): Promise<string> {
  const email = normalizeEmail(input.email);
  const password = validatePassword(input.password);
  const profile = {
    nickname: normalizeNickname(input.nickname),
    full_name: normalizeOptionalText(input.fullName),
    ra: normalizeRa(input.ra),
    cpf: normalizeCpf(input.cpf),
    course: normalizeCourseInput(input.course),
  };
  if (await findUser(email)) throw new ConflictError("E-mail already registered");

  const passwordHash = await hashPassword(password);
  try {
    await db.insert(users).values({ email, password: passwordHash, ...profile });
  } catch (error) {
    if (!isUniqueViolation(error)) throw error;
    // Two simultaneous registrations, or an RA/CPF that is taken.
    throw new ConflictError((await findUser(email)) ? "E-mail already registered" : "RA or CPF already used by another user");
  }
  return email;
}

export async function getUserPayload(email: string): Promise<UserPayload> {
  const user = await first(db.select().from(users).where(eq(users.email, email)));

  if (!user) throw new UnauthorizedError(`User with email ${email} not found`);

  return {
    email: user.email,
    nickname: user.nickname,
    full_name: user.full_name,
    profile_photo_url: user.profile_photo_url,
  };
}

/** The stored e-mail when the credentials match, otherwise null. */
export async function validateUserAuth(email: unknown, password: unknown): Promise<string | null> {
  if (typeof email !== "string" || typeof password !== "string") return null;
  const user = await findUser(email);
  if (!user) return null;
  return (await verifyPassword(password, user.password)) ? user.email : null;
}

export interface Profile extends UserPayload {
  ra: string | null;
  cpf: string | null;
  course: string | null;
  /** Whether the user is in the LEU's board now (president, vice or director). */
  leu_board: boolean;
  /** AAAs whose board the user is in now, by site code ("FEEC"). */
  board_of: string[];
  /** Whether the user manages the members of some organization (presidency or Secretaria). */
  manages_members: boolean;
  /** Whether the user edits some organization itself (presidency or Marketing). */
  manages_identity: boolean;
}

/** Boards the user is in now. Only guides the interface: each write checks its own permission. */
async function getBoards(email: string): Promise<Pick<Profile, "leu_board" | "board_of" | "manages_members" | "manages_identity">> {
  const rows = await db
    .select({
      kind: organizations.kind,
      short_name: organizations.short_name,
      site_code: organizations.site_code,
      organization_id: organization_positions.organization_id,
      role: organization_positions.role,
      director_area: organization_positions.director_area,
    })
    .from(organization_positions)
    .innerJoin(organizations, eq(organizations.id, organization_positions.organization_id))
    .where(and(
      eq(organization_positions.user_email, email),
      isNull(organization_positions.ended_on),
      inArray(organization_positions.role, ["presidente", "vice", "diretor"]),
    ))
    .orderBy(organizations.short_name);
  return {
    leu_board: rows.some((row) => row.kind === "leu"),
    board_of: rows.filter((row) => row.kind === "atletica").map(siteCode),
    manages_members: rows.some((row) => managesMembersOf(row, row.organization_id)),
    manages_identity: rows.some((row) => managesIdentityOf(row, row.organization_id)),
  };
}

export async function getProfile(email: string): Promise<Profile> {
  const user = await first(db.select().from(users).where(eq(users.email, email)));

  if (!user) throw new UnauthorizedError(`User with email ${email} not found`);

  return {
    email: user.email,
    nickname: user.nickname,
    full_name: user.full_name,
    ra: user.ra,
    cpf: user.cpf,
    course: user.course,
    profile_photo_url: user.profile_photo_url,
    ...(await getBoards(email)),
  };
}

/** Changes only the fields present in `input`. */
export async function updateProfile(email: string, input: UpdateProfileInput): Promise<Profile> {
  const changes: Partial<User> = {};

  if (input.nickname !== undefined) changes.nickname = normalizeNickname(input.nickname);
  if (input.fullName !== undefined) changes.full_name = normalizeOptionalText(input.fullName);
  if (input.ra !== undefined) changes.ra = normalizeRa(input.ra);
  if (input.cpf !== undefined) changes.cpf = normalizeCpf(input.cpf);
  if (input.course !== undefined) changes.course = normalizeCourseInput(input.course);

  if (Object.keys(changes).length === 0)
    throw new ValidationError("Provide at least one field to update");

  try {
    await db.update(users).set(changes).where(eq(users.email, email));
  } catch (error) {
    if (isUniqueViolation(error))
      throw new ConflictError("RA or CPF already used by another user");
    throw error;
  }

  return getProfile(email);
}

export async function changePassword(
  email: string,
  input: { currentPassword?: unknown; newPassword?: unknown },
): Promise<void> {
  const newPassword = validatePassword(input.newPassword);
  if (!(await validateUserAuth(email, input.currentPassword)))
    throw new ValidationError("Current password is incorrect");
  await db.update(users).set({ password: await hashPassword(newPassword) }).where(eq(users.email, email));
}

export async function updateProfilePhoto(email: string, photoUrl: string): Promise<Profile> {
  await db.update(users).set({ profile_photo_url: photoUrl }).where(eq(users.email, email));
  return getProfile(email);
}
