// "local" -> "LOCAL", "s3" -> "S3" (small label on the provider card)
const providerLabel = (p) => (p ? String(p).toUpperCase() : "");

// Folders a NEW storage starts with (Add Storage => Create Storage form)
export const DEFAULT_FOLDERS = ["general", "images", "documents"];

// API list -> configs for the page.
// If the backend field names change, edit only this function.
export function mapFileStorageConfigs(data) {
  const list = Array.isArray(data) ? data : [];

  return list.map((c) => {
    const folders = Array.isArray(c.allowed_folders) ? c.allowed_folders : [];
    return {
      id: c.id,
      name: c.name ?? "",
      provider: c.provider ?? "local",
      type: providerLabel(c.provider), // label shown on the card
      active: Boolean(c.is_active),
      isDefault: Boolean(c.is_default),
      basePath: c.base_path ?? "",
      publicBaseUrl: c.public_base_url ?? "",
      endpointUrl: c.endpoint_url ?? "",
      bucketName: c.bucket_name ?? "",
      region: c.region ?? "",
      username: c.username ?? "",
      folders,
      foldersCount: folders.length,
      foldersList: folders.join(" / "),
      settings: c.settings ?? {},
      // The API never returns the secrets, only whether they are already saved
      hasAccessKey: Boolean(c.has_access_key),
      hasSecretKey: Boolean(c.has_secret_key),
      hasPassword: Boolean(c.has_password),
    };
  });
}

// Form values -> PUT body (Edit Storage).
// Empty secret fields are NOT sent, so a saved key / password is not wiped by accident.
// TODO: confirm the field names and this secret behaviour with the backend.
export function toFileStoragePayload(form) {
  const body = {
    name: form.name.trim(),
    provider: form.provider,
    is_active: form.active,
    is_default: form.isDefault,
    base_path: form.basePath.trim(),
    public_base_url: form.publicBaseUrl.trim(),
    endpoint_url: form.endpointUrl.trim(),
    bucket_name: form.bucketName.trim(),
    region: form.region.trim(),
    username: form.username.trim(),
    allowed_folders: form.folders,
    settings: form.settings ?? {},
  };

  if (form.accessKey.trim()) body.access_key = form.accessKey.trim();
  if (form.secretKey.trim()) body.secret_key = form.secretKey.trim();
  if (form.password) body.password = form.password;

  return body;
}

// Form values -> POST body (Create Storage). It has exactly the fields the backend's own page sends:
// `id: null`, is_active / is_default as 1 / 0, and the three secrets always present (empty strings when not filled).
// There is nothing saved yet on a new storage, so no secret can be wiped here.
export function toFileStorageCreatePayload(form) {
  return {
    id: null,
    name: form.name.trim(),
    provider: form.provider,
    is_active: form.active ? 1 : 0,
    is_default: form.isDefault ? 1 : 0,
    base_path: form.basePath.trim(),
    public_base_url: form.publicBaseUrl.trim(),
    endpoint_url: form.endpointUrl.trim(),
    bucket_name: form.bucketName.trim(),
    region: form.region.trim(),
    username: form.username.trim(),
    access_key: form.accessKey.trim(),
    secret_key: form.secretKey.trim(),
    password: form.password,
    allowed_folders: form.folders,
  };
}

/* ---------------- Permitted folders helpers ---------------- */

// " Campaigns/Images " -> "campaigns/images"
export const normalizeFolder = (raw) =>
  String(raw)
    .trim()
    .toLowerCase()
    .replace(/\\/g, "/")
    .replace(/\s+/g, "-")
    .replace(/\/{2,}/g, "/")
    .replace(/^\/+|\/+$/g, "");

// letters, numbers, "_" and "-"; nested folders like "campaigns/images" are allowed
export const isValidFolder = (folder) => /^[a-z0-9_-]+(\/[a-z0-9_-]+)*$/.test(folder);