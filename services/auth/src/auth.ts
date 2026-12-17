import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { betterAuth } from "better-auth/minimal";
import { jwt } from "better-auth/plugins";
import { drizzle } from "drizzle-orm/d1";
import { schema } from "./schema";

export type Bindings = {
  DB: D1Database;
  ASSETS: Fetcher;
  APP_NAME: string;
  AUTH_ALLOWED_ORIGINS: string;
  BETTER_AUTH_SECRET: string;
  BETTER_AUTH_URL?: string;
  RESEND_API_KEY?: string;
  RESET_EMAIL_FROM?: string;
};

function allowedOrigins(env: Bindings, requestOrigin: string) {
  return [
    "https://imantas.de",
    "https://*.imantas.de",
    ...env.AUTH_ALLOWED_ORIGINS.split(",").map((origin) => origin.trim()),
    env.BETTER_AUTH_URL,
    requestOrigin
  ].filter((origin): origin is string => Boolean(origin));
}

export function isAllowedOrigin(origin: string, env: Bindings) {
  const configured = env.AUTH_ALLOWED_ORIGINS
    .split(",")
    .map((item) => item.trim());
  if (configured.includes(origin)) return true;

  try {
    const url = new URL(origin);
    return url.protocol === "https:"
      && (url.hostname === "imantas.de" || url.hostname.endsWith(".imantas.de"));
  } catch {
    return false;
  }
}

export function createAuth(env: Bindings, requestOrigin: string) {
  const baseURL = new URL(env.BETTER_AUTH_URL || requestOrigin).origin;
  const trustedOrigins = [...new Set(allowedOrigins(env, requestOrigin))];

  return betterAuth({
    appName: env.APP_NAME,
    baseURL,
    secret: env.BETTER_AUTH_SECRET,
    trustedOrigins,
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 10,
      maxPasswordLength: 128,
      resetPasswordTokenExpiresIn: 60 * 60,
      sendResetPassword: async ({ user, token }, request) => {
        if (!env.RESEND_API_KEY || !env.RESET_EMAIL_FROM) {
          throw new Error("Password reset email is not configured.");
        }

        const resetURL = new URL("/reset-password", baseURL);
        resetURL.searchParams.set("token", token);

        const response = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${env.RESEND_API_KEY}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            from: env.RESET_EMAIL_FROM,
            to: [user.email],
            subject: "Passwort für dein IMANTAS-Konto zurücksetzen",
            text: [
              `Hallo ${user.name},`,
              "",
              "du hast eine Zurücksetzung deines Passworts angefordert.",
              "Öffne den folgenden Link. Er ist eine Stunde gültig:",
              resetURL.toString(),
              "",
              "Falls du die Anfrage nicht gestellt hast, kannst du diese E-Mail ignorieren."
            ].join("\n")
          })
        });

        if (!response.ok) {
          console.error("Password reset email failed", {
            status: response.status,
            provider: "resend"
          });
          throw new Error("Password reset email could not be sent.");
        }
      }
    },
    plugins: [
      jwt({
        jwt: {
          expirationTime: "15m",
          issuer: baseURL
        },
        jwks: {
          keyPairConfig: { alg: "EdDSA", crv: "Ed25519" },
          rotationInterval: 60 * 60 * 24 * 90,
          gracePeriod: 60 * 60 * 24
        }
      })
    ],
    database: drizzleAdapter(drizzle(env.DB, { schema }), {
      provider: "sqlite",
      schema
    }),
    advanced: {
      useSecureCookies: baseURL.startsWith("https://"),
      database: {}
    }
  });
}
