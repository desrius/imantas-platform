import { apps, type ImantasApp } from "@imantas/app-config";
import { createAuthClient, type AuthSession } from "@imantas/auth-client";

export { apps, type ImantasApp };
export type { AuthSession };

export class ImantasPlatformClient {
  readonly auth;

  constructor(authUrl: string) {
    this.auth = createAuthClient(authUrl);
  }

  async session() {
    return this.auth.session();
  }

  async availableApps(session: AuthSession | null): Promise<readonly ImantasApp[]> {
    return session ? apps : apps.filter((app) => !app.requiresAuth);
  }
}

export function createPlatformClient(authUrl: string) {
  return new ImantasPlatformClient(authUrl);
}
