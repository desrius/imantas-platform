import { apps, HOME_URL, type ImantasApp } from "@desrius/app-config";
import type { ReactNode } from "react";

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
  return (
    <header className="imantas-app-header">
      <HomeLink />
      <nav className="imantas-local-nav" aria-label={`${appName} navigation`}>
        {navigation.map((item) => <a key={item.href} href={item.href}>{item.label}</a>)}
      </nav>
      <div className="imantas-header-actions">
        <label className="imantas-app-switcher">
          <span className="imantas-sr-only">App wechseln</span>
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
        <UserMenu accountName={accountName}>{accountAction}</UserMenu>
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
