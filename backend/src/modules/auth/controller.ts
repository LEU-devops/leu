import { and, eq, inArray, isNull, sql } from "drizzle-orm";
import { organization_positions, organizations, users } from "../../db/schema";
import { db, first, isUniqueViolation } from "../../services/db";
import { isLeakedPassword } from "../../services/leakedPasswords";
import { hasTurnstile, verifyTurnstile } from "../../services/turnstile";
import { User, UserPayload } from "../../types/users";
import { MAX_COURSE_LENGTH, normalizeCourse } from "../../utils/courses";
import { hashPassword, passwordProblem, verifyPassword } from "../../utils/passwords";
import { managesIdentityOf, managesMembersOf } from "../organizations/permissions";
import { siteCode } from "../site/view";
import { deleteExpired, forget, giveBack, LIMITS, take, TooManyAttemptsError } from "./attempts";

export interface RegisterUserInput extends UpdateProfileInput {
  email?: unknown;
  password?: unknown;
}

export interface UpdateProfileInput {
  nickname?: unknown;
  fullName?: unknown;
  ra?: unknown;
  course?: unknown;
}

export class ValidationError extends Error {
  name = "Validation Error";
}

export class ConflictError extends Error {
  name = "Conflict Error";
}

/** Its own class so the site can say it next to the field. */
export class LeakedPasswordError extends ValidationError {
  code = "password_leaked";
}

/** The robot check is missing or did not pass. */
export class TurnstileError extends ValidationError {
  code = "turnstile";
}

/** The token is valid but its user no longer exists. */
export class UnauthorizedError extends Error {
  name = "Unauthorized Error";
}

export function onlyDigits(value: string): string {
  return value.replace(/\D/g, "");
}

function normalizeOptionalText(value: unknown, field: string, maxLength: number): string | null {
  if (value === undefined || value === null) return null;
  if (typeof value !== "string")
    throw new ValidationError(`${field} must be a string`);
  const trimmed = value.trim();
  if (trimmed.length > maxLength)
    throw new ValidationError(`${field} must have at most ${maxLength} characters`);
  return trimmed.length > 0 ? trimmed : null;
}

const MAX_FULL_NAME_LENGTH = 120;

function normalizeRa(value: unknown): string | null {
  const text = normalizeOptionalText(value, "ra", 20);
  if (text === null) return null;
  const digits = onlyDigits(text);
  if (!/^\d{6}$/.test(digits))
    throw new ValidationError("RA must have exactly 6 digits");
  return digits;
}

function normalizeNickname(value: unknown): string {
  if (typeof value !== "string" || value.trim().length === 0)
    throw new ValidationError("nickname is required");
  const nickname = value.trim();
  if (nickname.length > 60)
    throw new ValidationError("nickname must have at most 60 characters");
  return nickname;
}

function normalizeCourseInput(value: unknown): string | null {
  const text = normalizeOptionalText(value, "course", 255);
  if (text === null) return null;
  const course = normalizeCourse(text);
  if (course.length > MAX_COURSE_LENGTH)
    throw new ValidationError(`course must have at most ${MAX_COURSE_LENGTH} characters`);
  return course || null;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function normalizeEmail(value: unknown): string {
  const email = typeof value === "string" ? value.trim().toLowerCase() : "";
  if (!EMAIL.test(email) || email.length > 255)
    throw new ValidationError("email must be a valid e-mail");
  return email;
}

function validatePassword(value: unknown): string {
  if (typeof value !== "string") throw new ValidationError("password must be a string");
  const problem = passwordProblem(value);
  if (problem) throw new ValidationError(problem);
  return value;
}

/** E-mails are compared ignoring case: older accounts may have been saved with capitals. */
async function findUser(email: string): Promise<User | undefined> {
  return first(db.select().from(users).where(sql`lower(${users.email}) = ${email.trim().toLowerCase()}`));
}

async function refuseLeaked(password: string): Promise<void> {
  if (await isLeakedPassword(password))
    throw new LeakedPasswordError("This password appears in known data leaks");
}

/** Everything the sign-up form can get wrong, before counting it or asking other services. */
function parseRegistration(input: RegisterUserInput) {
  return {
    email: normalizeEmail(input.email),
    password: validatePassword(input.password),
    profile: {
      nickname: normalizeNickname(input.nickname),
      full_name: normalizeOptionalText(input.fullName, "full name", MAX_FULL_NAME_LENGTH),
      ra: normalizeRa(input.ra),
      course: normalizeCourseInput(input.course),
    },
  };
}

/** Creates the account and returns its e-mail as stored. */
export async function registerUser(input: RegisterUserInput): Promise<string> {
  const registration = parseRegistration(input);
  await refuseLeaked(registration.password);
  return insertAccount(registration);
}

async function insertAccount({ email, password, profile }: ReturnType<typeof parseRegistration>): Promise<string> {
  if (await findUser(email)) throw new ConflictError("E-mail already registered");

  const passwordHash = await hashPassword(password);
  try {
    await db.insert(users).values({ email, password: passwordHash, ...profile });
  } catch (error) {
    if (!isUniqueViolation(error)) throw error;
    // Two simultaneous registrations, or an RA that is taken.
    throw new ConflictError((await findUser(email)) ? "E-mail already registered" : "RA already used by another user");
  }
  return email;
}

/** Sign-up through the site: the same, for people, a few per hour from each address. */
export async function signUp(input: RegisterUserInput & { turnstileToken?: unknown }, ip: string): Promise<string> {
  const registration = parseRegistration(input);
  if (!(await verifyTurnstile(input.turnstileToken, ip))) throw new TurnstileError("Turnstile check failed");
  // Before counting: many people share the address of the university. An e-mail already used counts, or the limit
  // would not stop who tries to find out which ones have an account.
  await refuseLeaked(registration.password);
  await deleteExpired();
  const attempt = await take(LIMITS.registerOfAddress, ip);
  if (!attempt.allowed) throw new TooManyAttemptsError(attempt.wait);
  return insertAccount(registration);
}

export async function getUserPayload(email: string): Promise<UserPayload> {
  const user = await first(db.select().from(users).where(eq(users.email, email)));

  if (!user) throw new UnauthorizedError(`User with email ${email} not found`);

  return {
    email: user.email,
    public_id: user.public_id,
    nickname: user.nickname,
    full_name: user.full_name,
    profile_photo_url: user.profile_photo_url,
  };
}

/** The stored e-mail when the credentials match, otherwise null. */
export async function validateUserAuth(email: unknown, password: unknown): Promise<string | null> {
  if (typeof email !== "string" || typeof password !== "string") return null;
  const user = await findUser(email);
  return (await verifyPassword(password, user?.password)) ? user!.email : null;
}

/**
 * Login through the site: the stored e-mail, or null when the credentials do not match. Accounts that do not
 * exist count and take the same time as the others, so the answer does not tell which ones exist.
 */
export async function logIn(input: { email?: unknown; password?: unknown; turnstileToken?: unknown }, ip: string): Promise<string | null> {
  const { email, password, turnstileToken } = input;
  if (typeof email !== "string" || typeof password !== "string") return null;
  const account = email.trim().toLowerCase();

  await deleteExpired();
  const fromAddress = await take(LIMITS.loginFromAddress, account, ip);
  if (!fromAddress.allowed) throw new TooManyAttemptsError(fromAddress.wait);
  const ofAddress = await take(LIMITS.loginOfAddress, ip);
  if (!ofAddress.allowed) {
    await giveBack(fromAddress);
    throw new TooManyAttemptsError(ofAddress.wait);
  }
  const ofAccount = await take(LIMITS.loginOfAccount, account);
  // Without the key of Turnstile nobody could pass the check, and the account would be locked.
  if (!ofAccount.allowed && !hasTurnstile())
    console.warn("[login] an account passed the limit of attempts and TURNSTILE_SECRET_KEY is missing: robot check skipped");
  else if (!ofAccount.allowed && !(await verifyTurnstile(turnstileToken, ip))) {
    await giveBack(fromAddress, ofAddress, ofAccount);
    throw new TurnstileError("Turnstile check failed");
  }

  const stored = await validateUserAuth(email, password);
  if (stored !== null) {
    await forget(fromAddress);
    await giveBack(ofAddress, ofAccount);
  }
  return stored;
}

export interface Profile extends UserPayload {
  ra: string | null;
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
    public_id: user.public_id,
    nickname: user.nickname,
    full_name: user.full_name,
    ra: user.ra,
    course: user.course,
    profile_photo_url: user.profile_photo_url,
    ...(await getBoards(email)),
  };
}

/** Changes only the fields present in `input`. */
export async function updateProfile(email: string, input: UpdateProfileInput): Promise<Profile> {
  const changes: Partial<User> = {};

  if (input.nickname !== undefined) changes.nickname = normalizeNickname(input.nickname);
  if (input.fullName !== undefined) changes.full_name = normalizeOptionalText(input.fullName, "full name", MAX_FULL_NAME_LENGTH);
  if (input.ra !== undefined) changes.ra = normalizeRa(input.ra);
  if (input.course !== undefined) changes.course = normalizeCourseInput(input.course);

  if (Object.keys(changes).length === 0)
    throw new ValidationError("Provide at least one field to update");

  try {
    await db.update(users).set(changes).where(eq(users.email, email));
  } catch (error) {
    if (isUniqueViolation(error))
      throw new ConflictError("RA already used by another user");
    throw error;
  }

  return getProfile(email);
}

export async function changePassword(
  email: string,
  input: { currentPassword?: unknown; newPassword?: unknown },
): Promise<void> {
  const newPassword = validatePassword(input.newPassword);
  await deleteExpired();
  const attempt = await take(LIMITS.passwordOfAccount, email);
  if (!attempt.allowed) throw new TooManyAttemptsError(attempt.wait);
  if (!(await validateUserAuth(email, input.currentPassword)))
    throw new ValidationError("Current password is incorrect");
  await forget(attempt);
  await refuseLeaked(newPassword);
  await db.update(users).set({ password: await hashPassword(newPassword) }).where(eq(users.email, email));
}

export async function updateProfilePhoto(email: string, photoUrl: string): Promise<Profile> {
  await db.update(users).set({ profile_photo_url: photoUrl }).where(eq(users.email, email));
  return getProfile(email);
}
