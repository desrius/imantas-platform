import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { AppHeader, AppShell, HomeLink, UserMenu } from "../dist/index.js";

test("HomeLink always uses the central dashboard", () => {
  const html = renderToStaticMarkup(React.createElement(HomeLink));
  assert.match(html, /href="https:\/\/home\.imantas\.de"/);
  assert.match(html, /aria-label="IMANTAS Apps Dashboard"/);
});

test("AppHeader renders the shared switcher and account slot", () => {
  const html = renderToStaticMarkup(
    React.createElement(AppHeader, {
      appId: "music",
      appName: "Music",
      accountAction: React.createElement("button", null, "Logout")
    })
  );
  assert.match(html, /aria-label="App wechseln"/);
  assert.match(html, /value="music" selected=""/);
  assert.match(html, />Logout<\/button>/);
});

test("AppShell accepts a stable user menu slot", () => {
  const html = renderToStaticMarkup(
    React.createElement(AppShell, {
      appId: "vacation",
      appName: "Vacation",
      accountName: "Ada",
      accountAction: React.createElement(UserMenu, null, "Account")
    }, React.createElement("p", null, "Product content"))
  );
  assert.match(html, /Ada/);
  assert.match(html, /Product content/);
});
