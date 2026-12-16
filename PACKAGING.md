# Shared package releases

The `@desrius/*` packages are published to GitHub Packages. Third-party dependencies continue to
come from the default npm registry; GitHub Packages is used only for packages in the `@desrius`
scope.

The committed [`.npmrc`](.npmrc) contains no credential. It routes the `@desrius` scope to
`https://npm.pkg.github.com` and reads the token from `NODE_AUTH_TOKEN`.

## GitHub Actions publishing

The `Publish shared packages` workflow publishes all shared packages in dependency order when a
GitHub release is published, or when the workflow is run manually. It uses the short-lived
`GITHUB_TOKEN` and therefore needs no stored `NPM_TOKEN`.

Before the first release:

1. Confirm that this repository can write packages under **Settings > Actions > General >
   Workflow permissions**.
2. Update package versions:

   ```bash
   cd packages/app-shell
   pnpm version patch
   ```

   Bump each package that changed, plus dependent packages when required.
3. Commit and push the version changes.
4. Create a GitHub release, or run **Publish shared packages** manually.

## Publish locally

Create a GitHub personal access token (classic) with `write:packages` and `read:packages`, then run:

```bash
export NODE_AUTH_TOKEN=github_personal_access_token
pnpm install --frozen-lockfile
pnpm typecheck
pnpm build
pnpm test
pnpm --filter './packages/**' publish --no-git-checks
```

Do not commit the token or use an npmjs token.

## Install as a consumer

Commit the same `.npmrc` to the consumer repository and provide a GitHub token with
`read:packages`. GitHub Packages requires authentication even for packages linked to a public
repository.

```ini
@desrius:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}
```

Then replace any old `@imantas/*` package names:

```bash
export NODE_AUTH_TOKEN=github_personal_access_token
pnpm remove @imantas/app-shell @imantas/design-tokens
pnpm add @desrius/app-shell@^0.1.0 @desrius/design-tokens@^0.1.0
```

With npm:

```bash
export NODE_AUTH_TOKEN=github_personal_access_token
npm uninstall @imantas/app-shell @imantas/design-tokens
npm install @desrius/app-shell@^0.1.0 @desrius/design-tokens@^0.1.0
```

Update source imports to the new scope:

```ts
import "@desrius/design-tokens/styles.css";
import "@desrius/app-shell/styles.css";
import { AppShell } from "@desrius/app-shell";
```

For CI, write `NODE_AUTH_TOKEN` from a GitHub secret and grant the token `read:packages`. A
workflow in a private consumer repository may also use `secrets.GITHUB_TOKEN` when repository
permissions allow access to the package.
