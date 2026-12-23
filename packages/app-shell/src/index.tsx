import { apps, HOME_URL, type ImantasApp } from "@desrius/app-config";
import { useEffect, useRef, useState, type ReactNode } from "react";

export type ImantasTheme = "light" | "dark";
const THEME_STORAGE_KEY = "imantas-theme";

function storedTheme(): ImantasTheme {
  if (typeof document === "undefined") return "light";
  const cookie = document.cookie
    .split("; ")
    .find((item) => item.startsWith(`${THEME_STORAGE_KEY}=`))
    ?.split("=")[1];
  const local = localStorage.getItem(THEME_STORAGE_KEY);
  const preference = cookie === "dark" || cookie === "light" ? cookie : local;
  if (preference === "dark" || preference === "light") return preference;
  return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function setImantasTheme(theme: ImantasTheme) {
  document.documentElement.dataset.imantasTheme = theme;
  document.querySelector('meta[name="color-scheme"]')?.setAttribute("content", theme);
  localStorage.setItem(THEME_STORAGE_KEY, theme);
  const sharedDomain = location.hostname.endsWith(".imantas.de") ? "; Domain=.imantas.de; Secure" : "";
  document.cookie = `${THEME_STORAGE_KEY}=${theme}; Path=/; Max-Age=31536000; SameSite=Lax${sharedDomain}`;
  window.dispatchEvent(new CustomEvent("imantas-theme-change", { detail: theme }));
}

export function initializeImantasTheme() {
  const theme = storedTheme();
  setImantasTheme(theme);
  return theme;
}

export type LocalNavigationItem = {
  label: string;
  href: string;
};

export type AppShellProps = {
  appId: ImantasApp["id"];
  appName: string;
  children: ReactNode;
  accountName?: string;
  navigation?: readonly LocalNavigationItem[];
  accountAction?: ReactNode;
  appCatalog?: readonly ImantasApp[];
};

export function HomeLink({ className = "imantas-wordmark" }: { className?: string }) {
  return (
    <a className={className} href={HOME_URL} aria-label="IMANTAS Apps Dashboard">
      IMANTAS
    </a>
  );
}

export function UserMenu({
  children,
  accountName
}: {
  children?: ReactNode;
  accountName?: string;
}) {
  return (
    <div className="imantas-user-menu">
      {accountName && <span className="imantas-account-name">{accountName}</span>}
      {children}
    </div>
  );
}

export type AppHeaderProps = Omit<AppShellProps, "children">;

export function AppHeader({
  appId,
  appName,
  accountName,
  navigation = [],
  accountAction,
  appCatalog = apps
}: AppHeaderProps) {
  const [theme, setTheme] = useState<ImantasTheme>("light");
  const settingsRef = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const initial = initializeImantasTheme();
    setTheme(initial);
    const update = (event: Event) => {
      const next = (event as CustomEvent<ImantasTheme>).detail;
      if (next === "light" || next === "dark") setTheme(next);
    };
    window.addEventListener("imantas-theme-change", update);
    return () => window.removeEventListener("imantas-theme-change", update);
  }, []);

  useEffect(() => {
    const closeOnOutsideClick = (event: PointerEvent) => {
      const settings = settingsRef.current;
      if (settings?.open && event.target instanceof Node && !settings.contains(event.target)) {
        settings.open = false;
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      const settings = settingsRef.current;
      if (event.key !== "Escape" || !settings?.open) return;
      settings.open = false;
      settings.querySelector("summary")?.focus();
    };
    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  return (
    <header className="imantas-app-header">
      <HomeLink />
      <nav className="imantas-local-nav" aria-label={`${appName} navigation`}>
        {navigation.map((item) => <a key={item.href} href={item.href}>{item.label}</a>)}
      </nav>
      <div className="imantas-header-actions">
        {accountName && <span className="imantas-account-name">{accountName}</span>}
        <details className="imantas-settings" ref={settingsRef}>
          <summary className="imantas-settings-trigger" aria-label="Einstellungen öffnen" title="Einstellungen">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 7h6M14 7h6M4 17h2M10 17h10" />
              <circle cx="12" cy="7" r="2" />
              <circle cx="8" cy="17" r="2" />
            </svg>
          </summary>
          <div className="imantas-settings-menu">
            <div className="imantas-settings-heading">
              <strong>Einstellungen</strong>
              {accountName && <span>{accountName}</span>}
            </div>
            <label className="imantas-settings-field">
              <span>App wechseln</span>
              <select
                value={appId}
                onChange={(event) => {
                  const target = appCatalog.find((item) => item.id === event.target.value);
                  if (target) window.location.assign(target.url);
                }}
                aria-label="App wechseln"
              >
                {appCatalog.map((item) => (
                  <option key={item.id} value={item.id}>{item.name}</option>
                ))}
              </select>
            </label>
            <button
              className="imantas-settings-row"
              type="button"
              onClick={() => {
                const next = theme === "dark" ? "light" : "dark";
                setImantasTheme(next);
                setTheme(next);
              }}
            >
              <span>Darstellung</span>
              <strong>{theme === "dark" ? "Hellmodus" : "Dunkelmodus"} aktivieren</strong>
            </button>
            {accountAction && <div className="imantas-settings-account"><UserMenu>{accountAction}</UserMenu></div>}
          </div>
        </details>
      </div>
    </header>
  );
}

export function AppShell({
  appId,
  appName,
  children,
  accountName,
  navigation = [],
  accountAction,
  appCatalog = apps
}: AppShellProps) {
  return (
    <div className="imantas-app-shell">
      <AppHeader
        appId={appId}
        appName={appName}
        accountName={accountName}
        navigation={navigation}
        accountAction={accountAction}
        appCatalog={appCatalog}
      />
      <div className="imantas-app-content">{children}</div>
    </div>
  );
}
