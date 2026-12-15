# Shared package releases

## Public npm registry

The configured default is the public `https://registry.npmjs.org` registry. This is the simplest
consumer setup and matches the release workflow.

1. Confirm that you own the `@imantas` npm scope.
2. For a package's first release, publish it interactively once with your normal npm account and a
   one-time password.
3. In the npm package settings, add this GitHub repository as a trusted publisher:
   - Owner: `desrius`
   - Repository: `imantas-platform`
   - Workflow: `publish-packages.yml`
   - Environment: leave empty
4. Do not create an `NPM_TOKEN` GitHub secret. The workflow publishes through GitHub's short-lived
   OIDC identity.
5. Update package versions:

   ```bash
   cd packages/app-shell
   pnpm version patch
   ```

6. Commit and push the version changes.
7. Create a GitHub release or run **Publish shared packages** manually.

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
