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
export declare class AuthError extends Error {
    readonly status: number;
    constructor(message: string, status: number);
}
export declare class ImantasAuthClient {
    readonly authUrl: string;
    private tokenValue;
    private tokenExpiresAt;
    private tokenPromise;
    constructor(options: AuthClientOptions);
    loginUrl(returnTo?: string): string;
    session(): Promise<AuthSession | null>;
    signInEmail(email: string, password: string): Promise<void>;
    signUpEmail(name: string, email: string, password: string): Promise<void>;
    requestPasswordReset(email: string): Promise<void>;
    resetPassword(token: string, newPassword: string): Promise<void>;
    signOut(): Promise<void>;
    accessToken(): Promise<string>;
    authenticatedFetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response>;
    private fetchAccessToken;
    private post;
    private readJson;
    private clearToken;
}
export declare function createAuthClient(authUrl: string): ImantasAuthClient;
//# sourceMappingURL=index.d.ts.map