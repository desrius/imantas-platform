import { createRemoteJWKSet, jwtVerify, type JWTPayload } from "jose";

export type AuthenticatedUser = {
  id: string;
  email: string;
  name: string;
  emailVerified?: boolean;
};

export type AuthVerifierOptions = {
  authUrl: string;
  jwksUrl?: string;
};

export class AuthenticationError extends Error {
  readonly status = 401;

  constructor(message = "Authentication required") {
    super(message);
    this.name = "AuthenticationError";
  }
}

export function createAuthVerifier(options: AuthVerifierOptions) {
  const issuer = options.authUrl.replace(/\/+$/, "");
  const jwks = createRemoteJWKSet(new URL(options.jwksUrl || `${issuer}/api/auth/jwks`));

  return {
    async verify(token: string): Promise<AuthenticatedUser> {
      try {
        const { payload } = await jwtVerify(token, jwks, {
          issuer,
          audience: issuer,
          clockTolerance: 30
        });
        return userFromPayload(payload);
      } catch {
        throw new AuthenticationError("Invalid or expired access token");
      }
    },
    async request(request: Request): Promise<AuthenticatedUser> {
      const authorization = request.headers.get("authorization");
      if (!authorization?.startsWith("Bearer ")) throw new AuthenticationError();
      const token = authorization.slice("Bearer ".length).trim();
      if (!token) throw new AuthenticationError();
      return this.verify(token);
    }
  };
}

export function userFromPayload(payload: JWTPayload): AuthenticatedUser {
  if (
    typeof payload.sub !== "string" ||
    typeof payload.email !== "string" ||
    typeof payload.name !== "string"
  ) {
    throw new AuthenticationError("Token is missing required user claims");
  }

  return {
    id: payload.sub,
    email: payload.email,
    name: payload.name,
    emailVerified: payload.emailVerified === true
  };
}
