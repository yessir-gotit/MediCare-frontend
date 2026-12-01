export const TOKEN_KEY = "medicare.token";

// Mirrors the backend rule: 6+ chars, one number, one special character.
const PASSWORD_RULE = /^(?=.*\d)(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]).{6,}$/;

export function passwordProblem(password) {
  if (!password) return "Password is required";
  if (!PASSWORD_RULE.test(password))
    return "Use at least 6 characters with one number and one special character";
  return null;
}

// A Google account that never picked a role still belongs on /register/complete.
// Every page that redirects a signed-in user asks this first.
export function needsRole(user) {
  return Boolean(user && user.roleChosen === false);
}

export function getStoredToken() {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function storeToken(token) {
  window.localStorage.setItem(TOKEN_KEY, token);
}

export function clearStoredToken() {
  if (typeof window !== "undefined") window.localStorage.removeItem(TOKEN_KEY);
}

// Only allow same-site redirects after login.
export function safeNext(next) {
  if (!next || !next.startsWith("/") || next.startsWith("//")) return "/dashboard";
  return next;
}
