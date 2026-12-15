export type ImantasApp = {
    id: "home" | "vacation" | "news" | "music" | "profile";
    name: string;
    url: string;
    description: string;
    requiresAuth: boolean;
};
export declare const HOME_URL = "https://home.imantas.de";
export declare const AUTH_URL = "https://auth.imantas.de";
export declare const apps: readonly ImantasApp[];
export declare function getApp(id: ImantasApp["id"]): ImantasApp | undefined;
//# sourceMappingURL=index.d.ts.map