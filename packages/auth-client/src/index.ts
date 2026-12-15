export type ImantasUser = {
  id: string;
  email: string;
  name: string;
  image?: string | null;
  emailVerified: boolean;
};

export type AuthSession = {
  user: ImantasUser;
};

export type AuthClientOptions = {
  authUrl: string;
};

export class AuthError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "AuthError";
    this.status = status;
  }
}

export class ImantasAuthClient {
  readonly authUrl: string;
  private tokenValue: string | null = null;
  private tokenExpiresAt = 0;
  private tokenPromise: Promise<string> | null = null;

  constructor(options: AuthClientOptions) {
    this.authUrl = options.authUrl.replace(/\/+$/, "");
  }

  loginUrl(returnTo = window.location.href) {
    const url = new URL(this.authUrl);
    url.searchParams.set("returnTo", returnTo);
    return url.toString();
  }

  async session(): Promise<AuthSession | null> {
    const response = await fetch(`${this.authUrl}/api/auth/get-session`, {
      credentials: "include",
      headers: { Accept: "application/json" }
    });
    if (response.status === 401) return null;
    return this.readJson<AuthSession | null>(response);
  }

  async signInEmail(email: string, password: string) {
    await this.post("/api/auth/sign-in/email", { email, password });
    this.clearToken();
  }

  async signUpEmail(name: string, email: string, password: string) {
    await this.post("/api/auth/sign-up/email", { name, email, password });
    this.clearToken();
  }

  async requestPasswordReset(email: string) {
    await this.post("/api/auth/request-password-reset", { email });
  }

  async resetPassword(token: string, newPassword: string) {
    await this.post("/api/auth/reset-password", { token, newPassword });
  }

  async signOut() {
    await this.post("/api/auth/sign-out", {});
    this.clearToken();
  }

  async accessToken() {
    if (this.tokenValue && Date.now() < this.tokenExpiresAt) return this.tokenValue;
    if (this.tokenPromise) return this.tokenPromise;

    this.tokenPromise = this.fetchAccessToken().finally(() => {
      this.tokenPromise = null;
    });
    return this.tokenPromise;
  }

  async authenticatedFetch(input: RequestInfo | URL, init: RequestInit = {}) {
    const token = await this.accessToken();
    const headers = new Headers(init.headers);
    headers.set("Authorization", `Bearer ${token}`);
    return fetch(input, { ...init, headers });
  }

  private async fetchAccessToken() {
    const response = await fetch(`${this.authUrl}/api/auth/token`, {
      credentials: "include",
      headers: { Accept: "application/json" }
    });
    const { token } = await this.readJson<{ token: string }>(response);
    this.tokenValue = token;
    this.tokenExpiresAt = Date.now() + 12 * 60 * 1000;
    return token;
  }

  private async post(path: string, body: Record<string, string>) {
    const response = await fetch(`${this.authUrl}${path}`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
    return this.readJson(response);
  }

  private async readJson<T>(response: Response): Promise<T> {
    const payload = await response.json().catch(() => ({})) as T & { message?: string };
    if (!response.ok) {
      throw new AuthError(payload.message || "Die Anfrage konnte nicht abgeschlossen werden.", response.status);
    }
    return payload;
  }

  private clearToken() {
    this.tokenValue = null;
    this.tokenExpiresAt = 0;
  }
}

export function createAuthClient(authUrl: string) {
  return new ImantasAuthClient({ authUrl });
}
