const form = document.querySelector("#auth-form");
const title = document.querySelector("#title");
const error = document.querySelector("#error");
const status = document.querySelector("#status");
const authCard = document.querySelector("#auth-card");
const sessionCheck = document.querySelector("#session-check");
const sessionCheckMessage = document.querySelector("#session-check-message");
const retryAuthCheck = document.querySelector("#retry-auth-check");
const nameField = document.querySelector(".name-field");
const nameInput = nameField.querySelector("input");
const passwordInput = form.elements.password;
let mode = "sign-in";

const destination = new URLSearchParams(location.search).get("returnTo");
let safeDestination = "https://home.imantas.de";
if (destination) {
  try {
    const candidate = new URL(destination);
    const isPlatformOrigin = candidate.protocol === "https:" && (
      candidate.hostname === "imantas.de" || candidate.hostname.endsWith(".imantas.de")
    );
    const isLocalOrigin = candidate.protocol === "http:" && (
      candidate.hostname === "localhost" || candidate.hostname === "127.0.0.1"
    );
    if (
      (isPlatformOrigin || isLocalOrigin)
      && candidate.origin !== location.origin
    ) {
      safeDestination = candidate.toString();
    }
  } catch {
    // Invalid destinations use the central home page.
  }
}

const resetToken = location.pathname === "/reset-password"
  ? new URLSearchParams(location.search).get("token")
  : null;
if (resetToken) {
  mode = "reset";
  title.textContent = "Neues Passwort";
  document.querySelector(".tabs").hidden = true;
  document.querySelector(".email-field").hidden = true;
  form.elements.email.required = false;
  document.querySelector("#forgot").hidden = true;
  passwordInput.autocomplete = "new-password";
} else {
  nameField.hidden = true;
  nameInput.required = false;
}

function showSignIn() {
  sessionCheck.hidden = true;
  authCard.hidden = false;
}

async function checkSession() {
  retryAuthCheck.hidden = true;
  sessionCheckMessage.textContent = "IMANTAS-Konto wird geprüft…";
  try {
    const response = await fetch("/api/auth/get-session", {
      credentials: "same-origin",
      cache: "no-store",
      headers: { Accept: "application/json" }
    });
    if (response.status === 401) {
      showSignIn();
      return;
    }
    if (!response.ok) throw new Error(`Session check failed (${response.status})`);
    const session = await response.json();
    if (session?.user && !resetToken) {
      location.replace(safeDestination);
      return;
    }
    showSignIn();
  } catch {
    sessionCheckMessage.textContent = "Die Anmeldung konnte nicht geprüft werden.";
    retryAuthCheck.hidden = false;
  }
}

retryAuthCheck.addEventListener("click", () => void checkSession());
void checkSession();

for (const button of document.querySelectorAll("[data-mode]")) {
  button.addEventListener("click", () => {
    mode = button.dataset.mode;
    document.querySelectorAll("[data-mode]").forEach((item) => item.classList.toggle("active", item === button));
    title.textContent = mode === "sign-in" ? "Willkommen zurück" : "Konto erstellen";
    nameField.hidden = mode === "sign-in";
    nameInput.required = mode === "sign-up";
    passwordInput.autocomplete = mode === "sign-in" ? "current-password" : "new-password";
    error.textContent = "";
    status.textContent = "";
  });
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  error.textContent = "";
  const submit = form.querySelector("[type=submit]");
  submit.disabled = true;
  const values = new FormData(form);
  const body = mode === "reset"
    ? { token: resetToken, newPassword: String(values.get("password")) }
    : {
        email: String(values.get("email")),
        password: String(values.get("password")),
        ...(mode === "sign-up" ? { name: String(values.get("name")) } : {})
      };

  try {
    const path = mode === "reset" ? "reset-password" : `${mode}/email`;
    const response = await fetch(`/api/auth/${path}`, {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.message || "Anmeldung fehlgeschlagen.");
    if (mode === "reset") {
      status.textContent = "Passwort geändert. Du kannst dich jetzt anmelden.";
      form.reset();
      title.textContent = "Anmeldung möglich";
      submit.hidden = true;
    } else {
      location.assign(safeDestination);
    }
  } catch (requestError) {
    error.textContent = requestError instanceof Error ? requestError.message : "Die Anfrage ist fehlgeschlagen.";
  } finally {
    submit.disabled = false;
  }
});

document.querySelector("#forgot").addEventListener("click", async () => {
  const email = form.elements.email.value;
  if (!email) {
    error.textContent = "Gib zuerst deine E-Mail-Adresse ein.";
    form.elements.email.focus();
    return;
  }
  error.textContent = "";
  status.textContent = "Link wird angefordert…";
  try {
    const response = await fetch("/api/auth/request-password-reset", {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email })
    });
    if (!response.ok) {
      const result = await response.json().catch(() => ({}));
      throw new Error(result.message || "Link konnte nicht gesendet werden.");
    }
    status.textContent = "Falls das Konto existiert, wurde ein Reset-Link versandt.";
  } catch (requestError) {
    error.textContent = requestError instanceof Error ? requestError.message : "Die Anfrage ist fehlgeschlagen.";
    status.textContent = "";
  }
});
