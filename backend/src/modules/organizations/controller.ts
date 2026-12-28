import { and, asc, desc, eq, inArray, isNull, ne, or, sql } from "drizzle-orm";
import { organization_positions, organizations, sports_team_stints, users } from "../../db/schema";
import { db, first, isUniqueViolation, type Database } from "../../services/db";
import type { Organization, OrganizationRole } from "../../types/organizations";
import { MAX_COURSE_LENGTH, normalizeCourse } from "../../utils/courses";
import { isIsoDate, today } from "../../utils/dates";
import { siteCode } from "../site/view";
import {
  canChangePosition,
  isDirectorOf,
  managesIdentityOf,
  managesMembersOf,
  managesPresidencyOf,
  type HeldPosition,
  type Position,
  type PositionChange,
} from "./permissions";

export type { OrganizationRole };

export interface OrganizationMember {
  /** `users.public_id`. */
  public_id: string;
  /** Only for who manages the members (see viewer.ts). */
  email?: string;
  name: string;
  profile_photo_url: string | null;
  role: OrganizationRole;
  director_area: string | null;
}

/** Visual identity and public info of an organization (everything but its members). */
export type OrganizationIdentity = Organization;

export interface OrganizationHierarchy extends OrganizationIdentity {
  members: OrganizationMember[];
}

export class NotFoundError extends Error {
  name = "Not Found Error";
}

export class ValidationError extends Error {
  name = "Validation Error";
}

export class ForbiddenError extends Error {
  name = "Forbidden Error";
}

export class ConflictError extends Error {
  name = "Conflict Error";
}

export const ORGANIZATION_ROLES: OrganizationRole[] = [
  "presidente",
  "vice",
  "diretor",
  "conselheiro",
  "membro",
  "aluno",
];

/** Presidents and sports directors manage teams, DMs and awards. */
export function isSportsManager(position: Position): boolean {
  return position.role === "presidente" || isDirectorOf(position, "esportes");
}

/** Every position `email` holds now. */
export async function currentPositions(email: string, trx: Database = db): Promise<HeldPosition[]> {
  return trx
    .select({
      organization_id: organization_positions.organization_id,
      kind: organizations.kind,
      role: organization_positions.role,
      director_area: organization_positions.director_area,
    })
    .from(organization_positions)
    .innerJoin(organizations, eq(organizations.id, organization_positions.organization_id))
    .where(and(
      eq(organization_positions.user_email, email),
      isNull(organization_positions.ended_on),
    ));
}

export interface OrganizationPermissions {
  canManageMembers: boolean;
  /** Give, change and take the positions of president, vice and secretary. */
  canManagePresidency: boolean;
  canManageIdentity: boolean;
  /** Teams, rosters, DMs and awards of the organization. */
  canManageSports: boolean;
}

export async function getOrganizationPermissions(
  email: string,
  organizationId: number,
): Promise<OrganizationPermissions> {
  const held = await currentPositions(email);
  // Positions in the organization itself and in the LEU (which manages all).
  const positions = held.filter((position) => position.organization_id === organizationId || position.kind === "leu");
  return {
    canManageMembers: held.some((position) => managesMembersOf(position, organizationId)),
    canManagePresidency: held.some((position) => managesPresidencyOf(position, organizationId)),
    canManageIdentity: held.some((position) => managesIdentityOf(position, organizationId)),
    canManageSports: positions.some(isSportsManager),
  };
}

/** The Copas (editions, brackets, events, venues, schedule) are run by the LEU's sports managers. */
export async function canManageCopas(email: string): Promise<boolean> {
  const positions = await db
    .select({ role: organization_positions.role, director_area: organization_positions.director_area })
    .from(organization_positions)
    .innerJoin(organizations, eq(organizations.id, organization_positions.organization_id))
    .where(and(
      eq(organization_positions.user_email, email),
      isNull(organization_positions.ended_on),
      eq(organizations.kind, "leu"),
    ));
  return positions.some(isSportsManager);
}

export async function assertCanManageSports(
  email: string,
  organizationId: number,
): Promise<void> {
  await assertOrganizationExists(organizationId);
  if (!(await getOrganizationPermissions(email, organizationId)).canManageSports)
    throw new ForbiddenError("Only presidents and sports directors can manage teams and awards");
}

async function assertOrganizationExists(organizationId: number): Promise<void> {
  const exists = await first(db.select().from(organizations).where(eq(organizations.id, organizationId)));
  if (!exists) throw new NotFoundError(`Organization ${organizationId} not found`);
}

export async function assertCanManageMembers(
  email: string,
  organizationId: number,
): Promise<void> {
  await assertOrganizationExists(organizationId);
  if (!(await getOrganizationPermissions(email, organizationId)).canManageMembers)
    throw new ForbiddenError("Only the presidency and the secretaries of the organization or of the LEU can manage members");
}

export async function assertCanManageIdentity(
  email: string,
  organizationId: number,
): Promise<void> {
  await assertOrganizationExists(organizationId);
  if (!(await getOrganizationPermissions(email, organizationId)).canManageIdentity)
    throw new ForbiddenError("Only the presidency and the marketing directors of the organization or of the LEU can edit it");
}

async function hasPresident(trx: Database, organizationId: number): Promise<boolean> {
  return Boolean(await first(trx.select({ id: organization_positions.id }).from(organization_positions).where(and(
    eq(organization_positions.organization_id, organizationId),
    eq(organization_positions.role, "presidente"),
    isNull(organization_positions.ended_on),
  ))));
}

/**
 * Every change in the positions of an organization goes through here. `run` receives the transaction and
 * calls `allow` with each change before writing it. The changes of one organization run one at a time and
 * the permissions of `actor` are read inside, so they count what was saved just before.
 */
async function changePositions(
  actor: string,
  organizationId: number,
  run: (trx: Database, allow: (change: PositionChange) => void) => Promise<void>,
): Promise<void> {
  await db.transaction(async (trx) => {
    const [organization] = await trx.select({ kind: organizations.kind }).from(organizations)
      .where(eq(organizations.id, organizationId)).for("update");
    if (!organization) throw new NotFoundError(`Organization ${organizationId} not found`);

    const held = await currentPositions(actor, trx);
    const mustKeepPresident = organization.kind === "leu" && (await hasPresident(trx, organizationId));
    await run(trx, (change) => {
      if (!canChangePosition({ email: actor, held }, organizationId, change))
        throw new ForbiddenError("You cannot make this change in the positions");
    });
    if (mustKeepPresident && !(await hasPresident(trx, organizationId)))
      throw new ConflictError("The LEU must keep a president");
  });
}

const HEX_COLOR = /^#[0-9a-f]{6}$/i;
/** Only the shape the identity editor produces, since it is injected into inline styles. */
const GRADIENT = /^linear-gradient\(\d{1,3}deg, #[0-9a-f]{6} \d{1,3}%, #[0-9a-f]{6} \d{1,3}%\)$/i;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const INSTAGRAM_HANDLE = /^[a-z0-9._]{1,30}$/i;

function optionalText(value: unknown, field: string, maxLength: number): string | null {
  if (value === null || value === undefined) return null;
  if (typeof value !== "string") throw new ValidationError(`${field} must be a string`);
  const trimmed = value.trim();
  if (trimmed.length > maxLength)
    throw new ValidationError(`${field} must have at most ${maxLength} characters`);
  return trimmed.length > 0 ? trimmed : null;
}

function optionalUrl(value: unknown, field: string): string | null {
  const text = optionalText(value, field, 500);
  if (text === null) return null;
  const withScheme = /^https?:\/\//i.test(text) ? text : `https://${text}`;
  try {
    const url = new URL(withScheme);
    if (!url.hostname.includes(".")) throw new Error();
    return url.toString();
  } catch {
    throw new ValidationError(`${field} must be a valid URL`);
  }
}

/** Accepts "@handle", "handle" or an instagram.com URL; stores the bare handle. */
function instagramHandle(value: unknown): string | null {
  const text = optionalText(value, "instagram", 200);
  if (text === null) return null;
  const fromUrl = text.match(/instagram\.com\/([^/?#]+)/i)?.[1];
  const handle = (fromUrl ?? text).replace(/^@/, "");
  if (!INSTAGRAM_HANDLE.test(handle))
    throw new ValidationError("instagram must be a valid handle");
  return handle;
}

/** The site card has room for this much text (LIMITE_SOBRE_ATLETICA in the frontend). */
const MAX_ABOUT_LENGTH = 600;
const MAX_COURSES = 10;
const SITE_CODE = /^[A-Z0-9]{2,12}$/;

function parseCourses(value: unknown): string[] {
  if (!Array.isArray(value) || value.some((course) => typeof course !== "string"))
    throw new ValidationError("courses must be an array of strings");
  const courses = new Map<string, string>();
  for (const raw of value as string[]) {
    const course = normalizeCourse(raw);
    if (course.length === 0) continue;
    if (course.length > MAX_COURSE_LENGTH)
      throw new ValidationError(`Each course must have at most ${MAX_COURSE_LENGTH} characters`);
    if (!courses.has(course.toLowerCase())) courses.set(course.toLowerCase(), course);
  }
  if (courses.size > MAX_COURSES)
    throw new ValidationError(`courses must have at most ${MAX_COURSES} items`);
  return [...courses.values()];
}

function parseFoundedYear(value: unknown): number | null {
  if (value === null) return null;
  const currentYear = Number(today().slice(0, 4));
  if (typeof value !== "number" || !Number.isInteger(value) || value < 1900 || value > currentYear)
    throw new ValidationError(`founded_year must be a year between 1900 and ${currentYear}`);
  return value;
}

export type IdentityInput = Partial<Record<keyof OrganizationIdentity, unknown>>;

/** Updates the text fields of the identity. Only the fields present in `input` change. */
export async function updateOrganizationIdentity(
  organizationId: number,
  input: IdentityInput,
): Promise<OrganizationHierarchy> {
  const current = await first(db.select().from(organizations).where(eq(organizations.id, organizationId)));
  if (!current) throw new NotFoundError(`Organization ${organizationId} not found`);

  const changes: Partial<OrganizationIdentity> = {};

  if (input.short_name !== undefined) {
    const shortName = optionalText(input.short_name, "short_name", 20)?.toUpperCase();
    if (!shortName) throw new ValidationError("short_name is required");
    if (shortName !== current.short_name && current.kind === "leu")
      throw new ValidationError("The LEU short_name cannot be changed");
    changes.short_name = shortName;
  }
  if (input.name !== undefined) {
    const name = optionalText(input.name, "name", 200);
    if (name === null) throw new ValidationError("name is required");
    changes.name = name;
  }
  if (input.about !== undefined)
    changes.about = optionalText(input.about, "about", MAX_ABOUT_LENGTH);
  if (input.gradient !== undefined) {
    if (typeof input.gradient !== "string" || !GRADIENT.test(input.gradient.trim()))
      throw new ValidationError("Invalid gradient");
    changes.gradient = input.gradient.trim();
  }
  if (input.accent_color !== undefined) {
    const color = optionalText(input.accent_color, "accent_color", 7);
    if (color !== null && !HEX_COLOR.test(color))
      throw new ValidationError("accent_color must be a #RRGGBB color");
    changes.accent_color = color?.toLowerCase() ?? null;
  }
  if (input.instagram !== undefined) changes.instagram = instagramHandle(input.instagram);
  if (input.website !== undefined) changes.website = optionalUrl(input.website, "website");
  if (input.store_url !== undefined) changes.store_url = optionalUrl(input.store_url, "store_url");
  if (input.contact_email !== undefined) {
    const email = optionalText(input.contact_email, "contact_email", 200);
    if (email !== null && !EMAIL.test(email))
      throw new ValidationError("contact_email must be a valid e-mail");
    changes.contact_email = email;
  }
  if (input.courses !== undefined) changes.courses = parseCourses(input.courses);
  if (input.founded_year !== undefined) changes.founded_year = parseFoundedYear(input.founded_year);
  if (input.site_code !== undefined) {
    if (current.kind === "leu") throw new ValidationError("The LEU has no site_code");
    const code = optionalText(input.site_code, "site_code", 12)?.toUpperCase() ?? null;
    if (code !== null && !SITE_CODE.test(code))
      throw new ValidationError("site_code must have 2 to 12 letters or digits");
    changes.site_code = code;
  }

  if (Object.keys(changes).length === 0)
    throw new ValidationError("Nothing to change");

  for (const field of ["short_name", "name"] as const) {
    const value = changes[field];
    if (value === undefined || value === current[field]) continue;
    const taken = await first(db.select().from(organizations)
      .where(and(eq(sql`lower(${organizations[field]})`, value.toLowerCase()), ne(organizations.id, organizationId))));
    if (taken) throw new ConflictError(`Another organization already uses this ${field}`);
  }

  // The code may come from site_code or from short_name, so compare the resulting ones.
  // External organizations are not in the site, so their codes do not matter.
  if (current.kind !== "externa" && (changes.site_code !== undefined || changes.short_name !== undefined)) {
    const code = siteCode({ ...current, ...changes });
    const others = await db.select().from(organizations)
      .where(and(ne(organizations.id, organizationId), ne(organizations.kind, "externa")));
    if (others.some((other) => siteCode(other) === code))
      throw new ConflictError("Another organization already uses this site_code");
  }

  await db.update(organizations).set(changes).where(eq(organizations.id, organizationId));
  return getOrganizationHierarchy(organizationId);
}

export type IdentityImage = "logo" | "banner";

/** Sets (or clears, with null) the logo or banner URL; returns the previous URL. */
export async function setOrganizationImage(
  organizationId: number,
  kind: IdentityImage,
  url: string | null,
): Promise<{ previous: string | null; organization: OrganizationHierarchy }> {
  const column = kind === "logo" ? "logo_url" : "banner_url";
  const current = await first(db.select().from(organizations).where(eq(organizations.id, organizationId)));
  if (!current) throw new NotFoundError(`Organization ${organizationId} not found`);

  await db.update(organizations).set({ [column]: url }).where(eq(organizations.id, organizationId));
  return {
    previous: current[column],
    organization: await getOrganizationHierarchy(organizationId),
  };
}

export interface UserSearchResult {
  public_id: string;
  email: string;
  name: string;
  full_name: string | null;
  profile_photo_url: string | null;
}

/** Users matching `query` by nickname, full name or email (case-insensitive). */
export async function searchUsers(query: string): Promise<UserSearchResult[]> {
  const term = query.trim().toLowerCase();
  if (term.length < 3 || term.length > 255) return [];
  const like = `%${term.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;

  const rows = await db.select().from(users)
    .where(or(
      sql`lower(${users.nickname}) like ${like}`,
      sql`lower(coalesce(${users.full_name}, '')) like ${like}`,
      sql`lower(${users.email}) like ${like}`,
    ))
    .orderBy(asc(users.nickname))
    .limit(10);

  return rows.map((row) => ({
    public_id: row.public_id,
    email: row.email,
    name: row.nickname,
    full_name: row.full_name,
    profile_photo_url: row.profile_photo_url,
  }));
}

export interface MemberAddition {
  email: string;
  role: OrganizationRole;
  director_area: string | null;
}

export interface MembersChangeInput {
  add?: unknown;
  remove?: unknown;
}

const MAX_AREA_LENGTH = 60;

function parseRoleAndArea(input: { role?: unknown; director_area?: unknown }) {
  if (typeof input.role !== "string" || !ORGANIZATION_ROLES.includes(input.role as OrganizationRole))
    throw new ValidationError(`Invalid role: ${String(input.role)}`);
  const area = input.role === "diretor" ? optionalText(input.director_area, "director_area", MAX_AREA_LENGTH) : null;
  if (input.role === "diretor" && area === null)
    throw new ValidationError("Directors need a director_area");
  return { role: input.role as OrganizationRole, director_area: area };
}

function parseAdditions(raw: unknown): MemberAddition[] {
  if (raw === undefined) return [];
  if (!Array.isArray(raw)) throw new ValidationError("add must be an array");

  return raw.map((item) => {
    if (typeof item !== "object" || item === null)
      throw new ValidationError("Each addition must be an object");
    const { email, ...position } = item as Record<string, unknown>;
    if (typeof email !== "string" || email.trim().length === 0)
      throw new ValidationError("Each addition needs an email");
    return { email: email.trim(), ...parseRoleAndArea(position) };
  });
}

function parseRemovals(raw: unknown): string[] {
  if (raw === undefined) return [];
  if (!Array.isArray(raw) || raw.some((email) => typeof email !== "string"))
    throw new ValidationError("remove must be an array of emails");
  return raw.map((email: string) => email.trim());
}

/**
 * Ends the given open periods today. A period that also started today is deleted instead,
 * so undoing a change on the same day leaves no zero-length entry in the history.
 */
export async function closePeriods(
  trx: Database,
  table: typeof organization_positions | typeof sports_team_stints,
  ids: number[],
): Promise<void> {
  const day = today();
  await trx.delete(table).where(and(inArray(table.id, ids), eq(table.started_on, day)));
  await trx.update(table).set({ ended_on: day }).where(inArray(table.id, ids));
}

/**
 * Applies removals, then additions, atomically. Removing ends the person's current period;
 * adding opens a new one today. Removing and re-adding the same
 * email in one call changes that member's role.
 */
export async function updateOrganizationMembers(
  actor: string,
  organizationId: number,
  input: MembersChangeInput,
): Promise<OrganizationHierarchy> {
  const additions = parseAdditions(input.add);
  const removals = parseRemovals(input.remove);

  if (additions.length === 0 && removals.length === 0)
    throw new ValidationError("Nothing to change");

  const addedEmails = additions.map((addition) => addition.email);
  if (new Set(addedEmails).size !== addedEmails.length)
    throw new ValidationError("The same user cannot be added twice");

  await changePositions(actor, organizationId, async (trx, allow) => {
    for (const { email, ...position } of additions)
      if (!removals.includes(email)) allow({ email, before: null, after: { ...position, ended_on: null } });

    if (removals.length > 0) {
      const existing = await trx.select().from(organization_positions).where(and(
        eq(organization_positions.organization_id, organizationId),
        inArray(organization_positions.user_email, removals),
        isNull(organization_positions.ended_on),
      ));
      if (existing.length !== new Set(removals).size)
        throw new ValidationError("Some removed users are not members");
      for (const position of existing) {
        const added = additions.find((addition) => addition.email === position.user_email);
        allow({ email: position.user_email, before: position, after: added ? { ...added, ended_on: null } : null });
      }

      await closePeriods(trx, organization_positions, existing.map((position) => position.id));
    }

    if (additions.length > 0) {
      const found = await trx.select({ email: users.email }).from(users).where(inArray(users.email, addedEmails));
      if (found.length !== addedEmails.length)
        throw new ValidationError("Some added users do not exist");

      const alreadyMembers = await trx.select().from(organization_positions).where(and(
        eq(organization_positions.organization_id, organizationId),
        inArray(organization_positions.user_email, addedEmails),
        isNull(organization_positions.ended_on),
      ));
      if (alreadyMembers.length > 0)
        throw new ValidationError(
          `Already a member: ${alreadyMembers.map((row) => row.user_email).join(", ")}`,
        );

      for (const addition of additions) {
        // Undoing a removal made today reopens that period instead of starting a new one.
        const endedToday = await first(trx.select().from(organization_positions).where(and(
          eq(organization_positions.organization_id, organizationId),
          eq(organization_positions.user_email, addition.email),
          eq(organization_positions.role, addition.role),
          eq(organization_positions.ended_on, today()),
          addition.director_area === null
            ? isNull(organization_positions.director_area)
            : eq(organization_positions.director_area, addition.director_area),
        )));
        if (endedToday)
          await trx.update(organization_positions).set({ ended_on: null }).where(eq(organization_positions.id, endedToday.id));
        else
          await trx.insert(organization_positions).values({
            organization_id: organizationId,
            user_email: addition.email,
            role: addition.role,
            director_area: addition.director_area,
            started_on: today(),
          });
      }
    }
  });

  return getOrganizationHierarchy(organizationId);
}

const ROLE_PRIORITY: Record<OrganizationRole, number> = {
  presidente: 0,
  vice: 1,
  diretor: 2,
  conselheiro: 3,
  membro: 4,
  aluno: 5,
};

/** Every organization with its members ordered by role priority, e-mails included: answer it through `showOrganization`. */
export async function listOrganizationsHierarchy(): Promise<
  OrganizationHierarchy[]
> {
  const rows = await db.select().from(organizations)
    .orderBy(sql`case when ${organizations.kind} = 'leu' then 0 else 1 end`, asc(organizations.short_name));

  const members = await db
    .select({
      organization_id: organization_positions.organization_id,
      user_email: organization_positions.user_email,
      public_id: users.public_id,
      user_name: users.nickname,
      profile_photo_url: users.profile_photo_url,
      role: organization_positions.role,
      director_area: organization_positions.director_area,
    })
    .from(organization_positions)
    .innerJoin(users, eq(users.email, organization_positions.user_email))
    .where(isNull(organization_positions.ended_on));

  const grouped = new Map<number, OrganizationMember[]>();

  for (const member of members) {
    const list = grouped.get(member.organization_id) ?? [];
    list.push({
      public_id: member.public_id,
      email: member.user_email,
      name: member.user_name,
      profile_photo_url: member.profile_photo_url,
      role: member.role,
      director_area: member.director_area,
    });
    grouped.set(member.organization_id, list);
  }

  for (const list of grouped.values()) {
    list.sort((a, b) => {
      const roleDiff = ROLE_PRIORITY[a.role] - ROLE_PRIORITY[b.role];
      if (roleDiff !== 0) return roleDiff;

      const areaA = a.director_area ?? "";
      const areaB = b.director_area ?? "";
      const areaDiff = areaA.localeCompare(areaB, "pt-BR");
      if (areaDiff !== 0) return areaDiff;

      return a.name.localeCompare(b.name, "pt-BR");
    });
  }

  return rows.map((organization) => ({
    ...organization,
    members: grouped.get(organization.id) ?? [],
  }));
}

/** The organizations whose members `email` manages, with their members. */
export async function listManagedOrganizations(email: string): Promise<OrganizationHierarchy[]> {
  const positions = await currentPositions(email);
  return (await listOrganizationsHierarchy())
    .filter((organization) => positions.some((position) => managesMembersOf(position, organization.id)));
}

/** The organizations `email` can edit (name, visual identity, site texts), the LEU first. */
export async function listEditableOrganizations(email: string): Promise<OrganizationIdentity[]> {
  const positions = await currentPositions(email);
  const rows = await db.select().from(organizations)
    .orderBy(sql`case when ${organizations.kind} = 'leu' then 0 else 1 end`, asc(organizations.short_name));
  return rows.filter((organization) => positions.some((position) => managesIdentityOf(position, organization.id)));
}

/** The same, for one organization. */
export async function getOrganizationHierarchy(
  id: number,
): Promise<OrganizationHierarchy> {
  const hierarchy = await listOrganizationsHierarchy();
  const organization = hierarchy.find((row) => row.id === id);
  if (!organization) throw new NotFoundError(`Organization ${id} not found`);
  return organization;
}

/** Just enough of an organization to show its name, logo and colors next to a team. */
export type OrganizationSummary = Pick<Organization, "id" | "kind" | "short_name" | "name" | "logo_url" | "gradient" | "accent_color">;

export async function organizationSummaries(ids: number[]): Promise<Map<number, OrganizationSummary>> {
  if (ids.length === 0) return new Map();
  const rows = await db
    .select({
      id: organizations.id,
      kind: organizations.kind,
      short_name: organizations.short_name,
      name: organizations.name,
      logo_url: organizations.logo_url,
      gradient: organizations.gradient,
      accent_color: organizations.accent_color,
    })
    .from(organizations)
    .where(inArray(organizations.id, [...new Set(ids)]));
  return new Map(rows.map((row) => [row.id, row]));
}

// --- POSITION HISTORY ---

export interface Period {
  started_on: string;
  ended_on: string | null;
}

/**
 * Validates `{ started_on, ended_on }`: real dates, not in the future, start before end.
 * `ended_on: null` (or missing) means the period is current.
 */
export function parsePeriod(input: { started_on?: unknown; ended_on?: unknown }): Period {
  if (!isIsoDate(input.started_on))
    throw new ValidationError("started_on must be a date (YYYY-MM-DD)");
  const ended = input.ended_on === undefined || input.ended_on === null || input.ended_on === "" ? null : input.ended_on;
  if (ended !== null && !isIsoDate(ended))
    throw new ValidationError("ended_on must be a date (YYYY-MM-DD) or null");

  const day = today();
  if (input.started_on > day || (ended !== null && ended > day))
    throw new ValidationError("Dates cannot be in the future");
  if (ended !== null && ended < input.started_on)
    throw new ValidationError("ended_on must be on or after started_on");
  return { started_on: input.started_on, ended_on: ended };
}

export interface PositionView extends Period {
  id: number;
  public_id: string;
  email: string;
  name: string;
  profile_photo_url: string | null;
  role: OrganizationRole;
  director_area: string | null;
}

/** Every period of every person in the organization: current ones first, then the most recent. */
export async function listOrganizationPositions(organizationId: number): Promise<PositionView[]> {
  await assertOrganizationExists(organizationId);
  return db
    .select({
      id: organization_positions.id,
      public_id: users.public_id,
      email: organization_positions.user_email,
      name: users.nickname,
      profile_photo_url: users.profile_photo_url,
      role: organization_positions.role,
      director_area: organization_positions.director_area,
      started_on: organization_positions.started_on,
      ended_on: organization_positions.ended_on,
    })
    .from(organization_positions)
    .innerJoin(users, eq(users.email, organization_positions.user_email))
    .where(eq(organization_positions.organization_id, organizationId))
    .orderBy(sql`${organization_positions.ended_on} desc nulls first`, desc(organization_positions.started_on));
}

export interface PositionInput {
  email?: unknown;
  role?: unknown;
  director_area?: unknown;
  started_on?: unknown;
  ended_on?: unknown;
}

async function savePosition(write: () => Promise<unknown>) {
  try {
    await write();
  } catch (error) {
    if (isUniqueViolation(error))
      throw new ConflictError("This person already has a current position in this organization");
    throw error;
  }
}

/** Adds a period by hand, usually a past one from before the app existed. */
export async function createOrganizationPosition(actor: string, organizationId: number, input: PositionInput): Promise<PositionView[]> {
  if (typeof input.email !== "string" || !(await first(db.select().from(users).where(eq(users.email, input.email)))))
    throw new ValidationError("User does not exist");
  const email = input.email;
  const position = { ...parseRoleAndArea(input), ...parsePeriod(input) };

  await savePosition(() => changePositions(actor, organizationId, async (trx, allow) => {
    allow({ email, before: null, after: position });
    await trx.insert(organization_positions).values({ organization_id: organizationId, user_email: email, ...position });
  }));
  return listOrganizationPositions(organizationId);
}

async function positionRow(trx: Database, organizationId: number, id: number) {
  const row = await first(trx.select().from(organization_positions)
    .where(and(eq(organization_positions.id, id), eq(organization_positions.organization_id, organizationId))));
  if (!row) throw new NotFoundError(`Position ${id} not found`);
  return row;
}

/** Fixes the role or the dates of a period. */
export async function updateOrganizationPosition(actor: string, organizationId: number, id: number, input: PositionInput): Promise<PositionView[]> {
  await savePosition(() => changePositions(actor, organizationId, async (trx, allow) => {
    const row = await positionRow(trx, organizationId, id);
    const position = {
      ...parseRoleAndArea({
        role: input.role ?? row.role,
        director_area: input.director_area === undefined ? row.director_area : input.director_area,
      }),
      ...parsePeriod({
        started_on: input.started_on ?? row.started_on,
        ended_on: input.ended_on === undefined ? row.ended_on : input.ended_on,
      }),
    };
    allow({ email: row.user_email, before: row, after: position });
    await trx.update(organization_positions).set(position).where(eq(organization_positions.id, id));
  }));
  return listOrganizationPositions(organizationId);
}

/** Deletes a period entered by mistake (to end a current one, set its `ended_on`). */
export async function deleteOrganizationPosition(actor: string, organizationId: number, id: number): Promise<PositionView[]> {
  await changePositions(actor, organizationId, async (trx, allow) => {
    const row = await positionRow(trx, organizationId, id);
    allow({ email: row.user_email, before: row, after: null });
    await trx.delete(organization_positions).where(eq(organization_positions.id, id));
  });
  return listOrganizationPositions(organizationId);
}
