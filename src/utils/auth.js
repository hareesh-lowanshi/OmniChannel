const AUTH_KEY = "auth";

export const ROLES = {
  AGENT: "agent",
  MANAGER: "manager",
};

export const LOGIN_PATH = "/";

export const HOME_PATH = {
  [ROLES.AGENT]: "/agent",
  [ROLES.MANAGER]: "/manager",
};

export const normalizeRole = (role) => String(role || "").trim().toLowerCase();
export const isKnownRole = (role) => Object.values(ROLES).includes(normalizeRole(role));
export const getHomePath = (role) => HOME_PATH[normalizeRole(role)] || LOGIN_PATH;

/* ---------------- storage ---------------- */

export const clearAuth = () => {
  localStorage.removeItem(AUTH_KEY);
  sessionStorage.removeItem(AUTH_KEY);
};

// remember = true  -> localStorage (stays logged in after the browser is closed)
// remember = false -> sessionStorage (logged out when the tab is closed)
export const saveAuth = ({ token, user }, remember = true) => {
  clearAuth();
  const store = remember ? localStorage : sessionStorage;
  store.setItem(AUTH_KEY, JSON.stringify({ token, user }));
};

export const getAuth = () => {
  for (const store of [localStorage, sessionStorage]) {
    try {
      const raw = store.getItem(AUTH_KEY);
      if (raw) return JSON.parse(raw);
    } catch {
      store.removeItem(AUTH_KEY);
    }
  }
  return null;
};

export const getToken = () => getAuth()?.token ?? null;

/* ---------------- JWT expiry ---------------- */

const decodeJwt = (token) => {
  try {
    const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(payload));
  } catch {
    return null;
  }
};

// Token expiry time in milliseconds, or null if it can't be read
export const getTokenExpiry = () => {
  const exp = decodeJwt(getToken() || "")?.exp;
  return exp ? exp * 1000 : null;
};

export const isAuthenticated = () => {
  const token = getToken();
  if (!token) return false;
  const exp = getTokenExpiry();
  if (exp && Date.now() >= exp) {
    clearAuth();
    return false;
  }
  return true;
};

export const getRole = () => normalizeRole(getAuth()?.user?.role) || null;

export const logout = clearAuth;

/* ---------------- user info (for Sidebar / Drawer / Profile) ---------------- */

// "/uploads/a.png" -> "https://omniai.foneswitch.com/uploads/a.png"
const toAbsoluteUrl = (path) => {
  if (!path) return "";
  if (/^https?:\/\//i.test(path)) return path;
  try {
    return new URL(path, import.meta.env.VITE_API_URL).href;
  } catch {
    return "";
  }
};

export const getUserInfo = () => {
  const user = getAuth()?.user;
  const name = user?.display_name || user?.username || "User";
  const initials = name
    .split(" ")
    .filter(Boolean)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  return {
    name,
    initials,
    email: user?.email || "",
    picture: toAbsoluteUrl(user?.profile_picture_url),
  };
};