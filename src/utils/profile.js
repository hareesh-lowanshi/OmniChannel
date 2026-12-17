// Origin of the API server (e.g. https://omniai.foneswitch.com); uploaded files are served from it
const SERVER_ORIGIN = (() => {
  try {
    return new URL(import.meta.env.VITE_API_URL).origin;
  } catch {
    return "";
  }
})();

// "/uploads/a.png" -> "https://omniai.foneswitch.com/uploads/a.png" (absolute and blob URLs stay as they are)
export function toAbsoluteUrl(path) {
  if (!path) return null;
  if (/^(https?:|blob:|data:)/i.test(path)) return path;
  return `${SERVER_ORIGIN}${path.startsWith("/") ? "" : "/"}${path}`;
}

// Adds ?v=<time> so the browser does not show an old cached image after a new upload.
// blob: and data: URLs are left untouched.
function withCacheBuster(url) {
  if (!url || /^(blob:|data:)/i.test(url)) return url;
  return `${url}${url.includes("?") ? "&" : "?"}v=${Date.now()}`;
}

const capitalize = (s = "") => s.charAt(0).toUpperCase() + s.slice(1);

// "Tikam Mali" -> "TM"
export const getInitials = (name = "") =>
  name.trim().split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();

// API profile -> UI shape. If the backend field names change, edit only this function.
export function mapProfile(data) {
  return {
    name: data.display_name || data.username || "",
    role: capitalize(data.role),
    channel: data.channel ?? "",
    // Later the backend can send several channels (array or "whatsapp,web"); until then this stays null
    channels: data.channels ?? null,
    avatarUrl: withCacheBuster(toAbsoluteUrl(data.profile_picture_url)),
    values: {
      displayName: data.display_name ?? "",
      email: data.email ?? "",
      mobile: data.mobile ?? "",
      whatsapp: data.whatsapp_number ?? "",
      dob: data.date_of_birth ? String(data.date_of_birth).slice(0, 10) : "",
      notes: data.other_information ?? "",
    },
  };
}

// Mapped profile -> the small user object shown in the header, sidebar and drawer
export const toHeaderUser = (profile) => ({
  initials: getInitials(profile.name) || "?",
  name: profile.name,
  email: profile.values.email,
  avatarUrl: profile.avatarUrl,
});

// Form values -> request body for PUT /me/profile.
// If the backend expects different field names, edit only this function.
export const toPayload = (values) => ({
  display_name: values.displayName.trim(),
  email: values.email.trim(),
  mobile: values.mobile.trim(),
  whatsapp_number: values.whatsapp.trim(),
  date_of_birth: values.dob || null,
  other_information: values.notes.trim(),
});