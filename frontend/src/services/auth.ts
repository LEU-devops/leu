const TOKEN_KEY = "leu_token";

export interface AuthUser {
  /** Identifies the person in the answers of the API. */
  public_id: string;
  email: string;
  nickname: string;
  full_name: string | null;
  profile_photo_url: string | null;
}

export interface UserProfile extends AuthUser {
  ra: string | null;
  /** Without "Engenharia", e.g. "Elétrica". */
  course: string | null;
  /** In the LEU's board now (president, vice or director). */
  leu_board: boolean;
  /** AAAs whose board the user is in now, by site code ("FEEC"). */
  board_of: string[];
  /** Manages the members of some organization (presidency or Secretaria). */
  manages_members: boolean;
  /** Edits some organization itself (presidency or Marketing). */
  manages_identity: boolean;
}

/** Fired on `window` when someone logs in (the token changed), so the site reloads the user. */
export const SESSION_EVENT = "leu:session";

export function storeToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
  window.dispatchEvent(new Event(SESSION_EVENT));
}

export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    // Storage blocked in the browser: a visitor, and the pages still open (see /cookies).
    return null;
  }
}

export function clearToken() {
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch {
    // Nothing was stored.
  }
}

function decodeBase64Url(value: string): string {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
  return atob(padded);
}

export function getLoggedUser(): AuthUser | null {
  const token = getToken();
  if (!token) return null;

  try {
    const [, payloadPart] = token.split(".");
    if (!payloadPart) return null;

    const payload = JSON.parse(
      decodeBase64Url(payloadPart),
    ) as Partial<AuthUser>;
    if (
      typeof payload.email !== "string" ||
      typeof payload.nickname !== "string"
    )
      return null;

    return {
      public_id: payload.public_id ?? "",
      email: payload.email,
      nickname: payload.nickname,
      full_name:
        typeof payload.full_name === "string" || payload.full_name === null
          ? payload.full_name
          : null,
      profile_photo_url:
        typeof payload.profile_photo_url === "string" ||
        payload.profile_photo_url === null
          ? payload.profile_photo_url
          : null,
    };
  } catch {
    return null;
  }
}

export function getDisplayName(
  user: Pick<AuthUser, "nickname" | "full_name">,
): string {
  return user.full_name?.trim() || user.nickname;
}

/** Error of an account call. */
export class AuthError extends Error {
  /** HTTP status (401 wrong login, 409 already registered, 429 too many attempts...). */
  readonly status: number;
  /** Which refusal it was, when the status is not enough. */
  readonly code?: "turnstile" | "password_leaked";
  /** Seconds to wait before the next attempt (429). */
  readonly wait?: number;
  constructor(message: string, status: number, code?: AuthError["code"], wait?: number) {
    super(message);
    this.name = "AuthError";
    this.status = status;
    this.code = code;
    this.wait = wait;
  }
}

async function send(method: string, path: string, body: unknown): Promise<Response> {
  const token = getToken();
  const response = await fetch(`${import.meta.env.VITE_API_URL ?? "/api"}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    const text = await response.text();
    let error: { message?: string; code?: AuthError["code"] } = {};
    try {
      error = JSON.parse(text);
    } catch {
      // Not JSON: keep the text.
    }
    throw new AuthError(error.message ?? text, response.status, error.code, Number(response.headers.get("Retry-After")) || undefined);
  }
  return response;
}

/** Logs in and stores the token. `turnstileToken` is only needed after an answer with the code "turnstile". */
export async function login(email: string, password: string, turnstileToken?: string): Promise<void> {
  const response = await send("POST", "/auth/login", { email, password, turnstileToken });
  storeToken(((await response.json()) as { token: string }).token);
}

export interface RegisterInput {
  email: string;
  /** At least 7 characters, with a capital letter and a special character. */
  password: string;
  nickname: string;
  fullName?: string | null;
  ra?: string | null;
  course?: string | null;
  turnstileToken?: string;
}

/** Creates the account and leaves the person logged in. */
export async function register(input: RegisterInput): Promise<void> {
  const response = await send("POST", "/auth/register", input);
  storeToken(((await response.json()) as { token: string }).token);
}

export async function changeMyPassword(currentPassword: string, newPassword: string): Promise<void> {
  await send("PUT", "/auth/me/password", { currentPassword, newPassword });
}

export async function getMyProfile(): Promise<UserProfile> {
  const response = await fetch(`${import.meta.env.VITE_API_URL}/auth/me`, {
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  if (!response.ok) throw new Error("Não foi possível carregar o perfil.");
  return response.json();
}

export async function updateMyProfile(input: {
  nickname?: string;
  fullName?: string | null;
  ra?: string | null;
  course?: string | null;
}): Promise<UserProfile> {
  const response = await fetch(`${import.meta.env.VITE_API_URL}/auth/me`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`,
    },
    body: JSON.stringify(input),
  });
  if (!response.ok) throw new Error(await response.text());
  return response.json();
}

export async function uploadMyProfilePhoto(file: File): Promise<UserProfile> {
  const response = await fetch(
    `${import.meta.env.VITE_API_URL}/auth/me/photo`,
    {
      method: "PUT",
      headers: {
        "Content-Type": file.type,
        Authorization: `Bearer ${getToken()}`,
      },
      body: await file.arrayBuffer(),
    },
  );
  if (!response.ok) throw new Error(await response.text());
  return response.json();
}
