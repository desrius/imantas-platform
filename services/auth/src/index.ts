import { Hono } from "hono";
import { cors } from "hono/cors";
import { createAuth, type Bindings } from "./auth";

type Variables = {
  auth: ReturnType<typeof createAuth>;
};

const app = new Hono<{ Bindings: Bindings; Variables: Variables }>();

app.use(
  "/api/auth/*",
  cors({
    origin: (origin, c) => {
      const allowedOrigins = String(c.env.AUTH_ALLOWED_ORIGINS ?? "")
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);
      return allowedOrigins.includes(origin) ? origin : null;
    },
    allowMethods: ["GET", "POST", "OPTIONS"],
    allowHeaders: ["Accept", "Content-Type", "Authorization"],
    credentials: true,
    maxAge: 600
  })
);

app.use("*", async (c, next) => {
  c.set("auth", createAuth(c.env, new URL(c.req.url).origin));
  await next();
});

app.on(["GET", "POST"], "/api/auth/*", (c) => c.get("auth").handler(c.req.raw));
app.get("/.well-known/openid-configuration", (c) =>
  c.json({
    issuer: new URL(c.env.BETTER_AUTH_URL || c.req.url).origin,
    jwks_uri: `${new URL(c.env.BETTER_AUTH_URL || c.req.url).origin}/api/auth/jwks`
  })
);
app.get("/api/health", (c) => c.json({ status: "ok" }));
app.notFound((c) => c.env.ASSETS.fetch(c.req.raw));

export default app;
