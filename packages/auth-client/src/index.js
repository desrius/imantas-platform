export class AuthError extends Error {
    status;
    constructor(message, status) {
        super(message);
        this.name = "AuthError";
        this.status = status;
    }
}
export class ImantasAuthClient {
    authUrl;
    tokenValue = null;
    tokenExpiresAt = 0;
    tokenPromise = null;
    constructor(options) {
        this.authUrl = options.authUrl.replace(/\/+$/, "");
    }
    loginUrl(returnTo = window.location.href) {
        const url = new URL(this.authUrl);
        url.searchParams.set("returnTo", returnTo);
        return url.toString();
    }
    async session() {
        const response = await fetch(`${this.authUrl}/api/auth/get-session`, {
            credentials: "include",
            headers: { Accept: "application/json" }
        });
        if (response.status === 401)
            return null;
        return this.readJson(response);
    }
    async signInEmail(email, password) {
        await this.post("/api/auth/sign-in/email", { email, password });
        this.clearToken();
    }
    async signUpEmail(name, email, password) {
        await this.post("/api/auth/sign-up/email", { name, email, password });
        this.clearToken();
    }
    async requestPasswordReset(email) {
        await this.post("/api/auth/request-password-reset", { email });
    }
    async resetPassword(token, newPassword) {
        await this.post("/api/auth/reset-password", { token, newPassword });
    }
    async signOut() {
        await this.post("/api/auth/sign-out", {});
        this.clearToken();
    }
    async accessToken() {
        if (this.tokenValue && Date.now() < this.tokenExpiresAt)
            return this.tokenValue;
        if (this.tokenPromise)
            return this.tokenPromise;
        this.tokenPromise = this.fetchAccessToken().finally(() => {
            this.tokenPromise = null;
        });
        return this.tokenPromise;
    }
    async authenticatedFetch(input, init = {}) {
        const token = await this.accessToken();
        const headers = new Headers(init.headers);
        headers.set("Authorization", `Bearer ${token}`);
        return fetch(input, { ...init, headers });
    }
    async fetchAccessToken() {
        const response = await fetch(`${this.authUrl}/api/auth/token`, {
            credentials: "include",
            headers: { Accept: "application/json" }
        });
        const { token } = await this.readJson(response);
        this.tokenValue = token;
        this.tokenExpiresAt = Date.now() + 12 * 60 * 1000;
        return token;
    }
    async post(path, body) {
        const response = await fetch(`${this.authUrl}${path}`, {
            method: "POST",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body)
        });
        return this.readJson(response);
    }
    async readJson(response) {
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) {
            throw new AuthError(payload.message || "Die Anfrage konnte nicht abgeschlossen werden.", response.status);
        }
        return payload;
    }
    clearToken() {
        this.tokenValue = null;
        this.tokenExpiresAt = 0;
    }
}
export function createAuthClient(authUrl) {
    return new ImantasAuthClient({ authUrl });
}
//# sourceMappingURL=index.js.map