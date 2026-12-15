# Shared package releases

## Public npm registry

The configured default is the public `https://registry.npmjs.org` registry. This is the simplest
consumer setup and matches the release workflow.

1. Confirm that you own the `@imantas` npm scope.
2. In the repository on GitHub, open **Settings → Secrets and variables → Actions**.
3. Prefer npm trusted publishing and link this repository/workflow to the npm packages. A release
   token can alternatively be stored as `NPM_TOKEN`, but trusted publishing avoids a long-lived
   token.
4. Update package versions:

   ```bash
   cd packages/app-shell
   pnpm version patch
   ```

5. Commit and push the version changes.
6. Create a GitHub release or run **Publish shared packages** manually.

Each release:

- installs with the committed lockfile,
- typechecks all packages,
- builds all packages,
- runs package tests,
- publishes in dependency order,
- generates npm provenance.

Consumers pin a compatible semver range:

```json
{
  "dependencies": {
    "@imantas/app-shell": "^0.1.0",
    "@imantas/design-tokens": "^0.1.0"
  }
}
```

## Private package manager

Use a private registry only if the packages contain code that must not be public. The current
packages expose reusable UI and protocol code, not product data or secrets.

GitHub Packages is an option:

```ini
@imantas:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}
always-auth=true
```

GitHub Packages requires repository package permissions and a token with `read:packages` for
consumers and `write:packages` for releases. Keep `.npmrc` credentials out of Git and provide
`NODE_AUTH_TOKEN` through the CI secret store. Update every consumer to point at the same registry;
do not mix the same scope across public npm and GitHub Packages without an explicit migration.

## Consumer update after a release

```bash
npm install @imantas/app-shell@latest @imantas/design-tokens@latest
npm run build
```

With pnpm:

```bash
pnpm add @imantas/app-shell@latest @imantas/design-tokens@latest
pnpm run build
```

This is the Phase 2 delivery boundary: a shared header change is released once in
`imantas-platform`, then each app intentionally updates its dependency and deploys independently.
