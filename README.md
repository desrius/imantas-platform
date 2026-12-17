# IMANTAS Platform

Shared identity and UI infrastructure for the independently deployed IMANTAS apps.

## Repositories and ownership

- `services/auth`: the single Better Auth/D1 identity service deployed at `auth.imantas.de`.
- `@desrius/auth-client`: browser session, sign-out and short-lived access-token client.
- `@desrius/auth-server`: server-side JWT verification against the auth service JWKS.
- `@desrius/app-config`: typed app catalogue and canonical platform origins.
- `@desrius/design-tokens`: framework-neutral CSS variables and TypeScript constants.
- `@desrius/platform-client`: shared auth plus platform metadata client.
- `@desrius/app-shell`: reusable React header, app switcher and account action slot.

Product data stays in each app repository. A user ID from the shared service is the only identity
coupling point.

## Authentication flow

1. An app asks `@desrius/auth-client` for the central session.
2. If no session exists, the app redirects to `auth.imantas.de?returnTo=...`.
3. The browser stores Better Auth's host-only `HttpOnly` cookie on the auth origin.
4. The client exchanges that session for a 15-minute JWT from `/api/auth/token`.
5. The app sends the JWT as a Bearer token. Its backend validates signature, issuer, audience and
   expiry through `@desrius/auth-server`.

No access token or session token is written to `localStorage`.

## Local development

```bash
pnpm install
cp services/auth/.dev.vars.example services/auth/.dev.vars
pnpm typecheck
pnpm build
```

Run the service from `services/auth`:

```bash
pnpm exec wrangler d1 migrations apply imantas-auth --local
pnpm exec wrangler dev --local
```

## Production checklist

1. Create the `imantas-auth` D1 database and update `database_id`.
2. Apply the migration remotely.
3. Set `BETTER_AUTH_SECRET`, `RESEND_API_KEY` and `RESET_EMAIL_FROM` as Worker secrets.
4. Set `BETTER_AUTH_URL=https://auth.imantas.de`.
5. Keep non-platform app origins explicit in `AUTH_ALLOWED_ORIGINS`. HTTPS subdomains of
   `imantas.de` are trusted by the service and still need valid Better Auth session cookies.
6. Publish the `@desrius` packages to GitHub Packages and update each app from pinned versions.
7. Rotate the auth secret only through a planned session-invalidation rollout.

## Phase 2 shared UI

React apps consume the published packages by name:

```tsx
import "@desrius/design-tokens/styles.css";
import "@desrius/app-shell/styles.css";
import { AppShell } from "@desrius/app-shell";

<AppShell appId="music" appName="Klaviertraining">
  <Lesson />
</AppShell>;
```

`AppShell`, `AppHeader`, `HomeLink` and `UserMenu` are one shared implementation. The canonical
Home URL is defined once in `@desrius/app-config`. Product navigation and account-specific actions
stay in the consuming app through props and slots.

See [PACKAGING.md](PACKAGING.md) for GitHub Packages publishing and consumer setup.

## Existing vacation-planner account migration

Do not import the combined D1 export directly: it can place `account` rows before their referenced
`user` rows. Export and import the tables independently in this order: `user`, `account`,
`verification`. Existing sessions are deliberately not migrated because their cookies belong to the
old planner origin.

If the planner's `0001_platform_user_id.sql` migration has already been applied, temporarily add the
same nullable column to the central `user` table before importing its export, then remove it:

```bash
pnpm exec wrangler d1 execute imantas-auth --remote \
  --command "ALTER TABLE user ADD COLUMN platform_user_id TEXT;"

pnpm exec wrangler d1 execute imantas-auth --remote --file /tmp/imantas-auth-user.sql
pnpm exec wrangler d1 execute imantas-auth --remote --file /tmp/imantas-auth-account.sql
pnpm exec wrangler d1 execute imantas-auth --remote --file /tmp/imantas-auth-verification.sql

pnpm exec wrangler d1 execute imantas-auth --remote \
  --command "ALTER TABLE user DROP COLUMN platform_user_id;"
```

If adding the column reports that it already exists, continue with the imports and skip its
addition. D1 rolls the failed import back, so retrying the ordered imports is safe when the central
database is still at the expected empty pre-import state.
