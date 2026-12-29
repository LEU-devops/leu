/** The LEU itself, an AAA of the LEU, or an atlética or league from outside. */
export type OrganizationKind = "leu" | "atletica" | "externa";

export type OrganizationRole =
  | "aluno"
  | "membro"
  | "conselheiro"
  | "diretor"
  | "presidente"
  | "vice";

export interface OrganizationMember {
  /** Identifies the person: the e-mail only comes to who manages the organization. */
  public_id: string;
  email?: string;
  name: string;
  profile_photo_url: string | null;
  role: OrganizationRole;
  director_area: string | null;
}

export interface OrganizationIdentity {
  id: number;
  kind: OrganizationKind;
  /** Sigla, the label used across the app ("AAAFEA"). */
  short_name: string;
  /** Full name ("Associação Atlética Acadêmica..."). */
  name: string;
  gradient: string;
  logo_url: string | null;
  banner_url: string | null;
  accent_color: string | null;
  /** Description shown on the organization's page. */
  about: string | null;
  instagram: string | null;
  website: string | null;
  contact_email: string | null;
  store_url: string | null;
  /** Short code used in the site ("FEEC"); null = `short_name` without "AAA". */
  site_code: string | null;
  /** Without "Engenharia", e.g. "Elétrica". */
  courses: string[];
  founded_year: number | null;
}

export interface OrganizationHierarchy extends OrganizationIdentity {
  members: OrganizationMember[];
}

/** An organization whose members the logged-in user manages. */
export interface ManagedOrganization extends OrganizationIdentity {
  members: (OrganizationMember & { email: string })[];
}

export interface OrganizationPermissions {
  canManageMembers: boolean;
  /** Also the presidency and the Secretaria: the ones that manage the members. */
  canManagePresidency: boolean;
  canManageIdentity: boolean;
  /** Teams, rosters, DMs and awards. */
  canManageSports: boolean;
}

/** Editable text fields of the identity (images are uploaded separately). */
export type IdentityChange = Partial<Omit<OrganizationIdentity, "id" | "kind" | "logo_url" | "banner_url">>;

export type IdentityImage = "logo" | "banner";

export interface UserSearchResult {
  public_id: string;
  email: string;
  name: string;
  full_name: string | null;
  profile_photo_url: string | null;
}

export interface MemberAddition {
  email: string;
  role: OrganizationRole;
  director_area: string | null;
}

export interface MembersChange {
  add: MemberAddition[];
  remove: string[];
}
