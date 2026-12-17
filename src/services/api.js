import axios from "axios";
import { clearAuth, getToken, LOGIN_PATH } from "../utils/auth";

const BASE_URL = import.meta.env.VITE_API_URL;
const TIMEOUT_MS = 15000;

/* ---------------- Errors ---------------- */

export class ApiError extends Error {
  constructor(message, status = 0, data = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data; // response body (e.g. { message, detail, code }), when there is one
  }
}

const defaultMessage = (status) => {
  if (status === 400 || status === 422) return "Please check the details and try again.";
  if (status === 401) return "Invalid username or password.";
  if (status === 403) return "You do not have permission to do this.";
  if (status === 404) return "Requested resource was not found.";
  if (status === 429) return "Too many attempts. Please try again later.";
  if (status >= 500) return "Server error. Please try again in a moment.";
  return "Something went wrong. Please try again.";
};

const sessionExpired = () => {
  clearAuth();
  if (window.location.pathname !== LOGIN_PATH) {
    window.location.replace(`${LOGIN_PATH}?expired=1`);
  }
};

/* ---------------- Axios instance ---------------- */

// No default Content-Type here: axios sets application/json for plain objects
// and multipart/form-data (with boundary) for FormData automatically.
const http = axios.create({
  baseURL: BASE_URL,
  timeout: TIMEOUT_MS,
});

// Attach the token to every request (except those with skipAuth: true)
http.interceptors.request.use((config) => {
  if (!config.skipAuth) {
    const token = getToken();
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Convert every error into an ApiError and auto-logout on 401
http.interceptors.response.use(
  (res) => {
    if (res.data?.ok === false) {
      throw new ApiError(res.data.message || res.data.error || defaultMessage(res.status), res.status, res.data);
    }
    return res;
  },
  (err) => {
    if (err instanceof ApiError) throw err;
    if (axios.isCancel(err)) throw new ApiError("Request cancelled.");
    if (err.code === "ECONNABORTED") throw new ApiError("Request timed out. Please try again.");
    if (!err.response) throw new ApiError("Unable to reach the server. Check your internet connection.");

    const { status, data } = err.response;

    if (status === 401 && !err.config?.skipAuth) {
      sessionExpired();
      throw new ApiError("Your session has expired. Please log in again.", 401);
    }

    throw new ApiError(data?.message || data?.error || defaultMessage(status), status, data);
  }
);

/**
 * Common helper: request("/chats"), request("/x", { method: "POST", body })
 * auth: false => don't send the token and don't auto-logout on 401 (used for login)
 * timeout: optional per-request timeout in ms (used by big uploads)
 */
export async function request(path, { method = "GET", body, auth = true, params, signal, timeout } = {}) {
  if (!BASE_URL) throw new ApiError("App is not configured (VITE_API_URL missing).");

  const res = await http.request({
    url: path,
    method,
    data: body,
    params,
    signal,
    timeout,
    skipAuth: !auth,
  });
  return res.data;
}

/* ---------------- Auth ---------------- */

// Response: { ok, token, user: { id, username, role, display_name, ... } }
export const loginUser = async ({ username, password }) => {
  const data = await request("/login", {
    method: "POST",
    body: { username: username.trim(), password },
    auth: false,
  });

  if (!data?.token || !data?.user?.role) {
    throw new ApiError("Unexpected response from server.");
  }
  return { token: data.token, user: data.user };
};



/* ---------------- Onboarding (public, no token) ---------------- */

// GET /onboarding/plans -> { ok, data: [plans], plans: [plans] }. Returns only the plan list.
export const getOnboardingPlans = async ({ signal } = {}) =>
  (await request("/onboarding/plans", { auth: false, signal })).data;

// POST /onboarding/register (Submit for Approval)
// TODO: confirm the body field names with the backend; change them here only.
export const registerTenant = (form) =>
  request("/onboarding/register", {
    method: "POST",
    auth: false,
    body: {
      plan_id: form.planId,
      company_name: form.companyName.trim(),
      subdomain: form.subdomain.trim().toLowerCase(),
      manager_name: form.managerName.trim(),
      email: form.email.trim(),
      mobile: form.mobile.replace(/[\s()-]/g, ""),
      whatsapp_number: form.whatsapp.replace(/[\s()-]/g, "") || undefined,
      password: form.password,
      password_confirmation: form.confirmPassword,
    },
  });



/* ---------------- Manager dashboard ---------------- */

// request() returns the full JSON body ({ ok, data, ... }), so these return only `.data`.
// channel: optional value of the `channel` query param (see CHANNEL_PARAM in utils/channels.js); empty = not sent.
export const getDashboardStats = async ({ channel, signal } = {}) =>
  (await request("/manager/dashboard-stats", { params: { channel: channel || undefined }, signal })).data;

export const getAgentStatus = async ({ channel, signal } = {}) =>
  (await request("/manager/agent-status", { params: { channel: channel || undefined }, signal })).data;

export const getRecentActivities = async ({ channel, signal } = {}) =>
  (await request("/manager/recent-activities", { params: { channel: channel || undefined }, signal })).data;

/* ---------------- Manager pause codes ---------------- */

const PAUSE_CODES_PATH = "/manager/pause-codes";

export const getPauseCodes = async ({ signal } = {}) =>
  (await request(PAUSE_CODES_PATH, { signal })).data;

export const createPauseCode = (body) =>
  request(PAUSE_CODES_PATH, { method: "POST", body });

export const updatePauseCode = (id, body) =>
  request(`${PAUSE_CODES_PATH}/${id}`, { method: "PUT", body });

export const deletePauseCode = (id) =>
  request(`${PAUSE_CODES_PATH}/${id}`, { method: "DELETE" });

/* ---------------- Manager dispositions ---------------- */

const DISPOSITIONS_PATH = "/manager/dispositions";

export const getDispositions = async ({ signal } = {}) =>
  (await request(DISPOSITIONS_PATH, { signal })).data;

export const createDisposition = (body) =>
  request(DISPOSITIONS_PATH, { method: "POST", body });

export const updateDisposition = (id, body) =>
  request(`${DISPOSITIONS_PATH}/${id}`, { method: "PUT", body });

export const deleteDisposition = (id) =>
  request(`${DISPOSITIONS_PATH}/${id}`, { method: "DELETE" });

/* ---------------- Manager users ---------------- */

const USERS_PATH = "/manager/users";

// role: "agent" | "manager"; isActive: 1 | 0 (empty = not sent, so every user comes back).
// The backend sends the list as both `data` and `users`; this returns just the list.
// Row fields are mapped in utils/users.js (toUser).
export const getUsers = async ({ role, isActive, signal } = {}) => {
  const body = await request(USERS_PATH, {
    params: {
      role: role || undefined,
      is_active: isActive === "" || isActive == null ? undefined : isActive,
    },
    signal,
  });
  return body.data ?? body.users ?? [];
};

// POST /manager/users (+ Create User)
// TODO: confirm the body field names with the backend (Network tab => users => Payload).
// body: { username, password, role, channel, is_active }
export const createUser = (body) => request(USERS_PATH, { method: "POST", body });

// PUT /manager/users/:id. Edit, Reset Password and Activate all use it, and always send the full user
// (username, role, channel, is_active); `password` is added only when it is changed.
// TODO: confirm the body field names with the backend (Network tab => users/12 => Payload).
export const updateUser = (id, body) => request(`${USERS_PATH}/${id}`, { method: "PUT", body });

// DELETE /manager/users/:id (Deactivate). It does not remove the user: the backend answers
// { ok, message: "USER_DEACTIVATED" } and the user stays in the list as Inactive.
export const deactivateUser = (id) => request(`${USERS_PATH}/${id}`, { method: "DELETE" });

// GET /manager/users/export -> the backend builds the CSV file. Returns it as a Blob.
export const exportUsers = async ({ signal } = {}) => {
  if (!BASE_URL) throw new ApiError("App is not configured (VITE_API_URL missing).");
  const res = await http.get(`${USERS_PATH}/export`, { responseType: "blob", signal });
  return res.data;
};

/* ---------------- My profile ---------------- */

export const getProfile = async ({ signal } = {}) =>
  (await request("/me/profile", { signal })).data;

export const updateProfile = (body) =>
  request("/me/profile", { method: "PUT", body });

// Multipart upload. "profile_picture" is the file field name the backend expects.
export const uploadProfilePicture = (file) => {
  const formData = new FormData();
  formData.append("profile_picture", file);
  return request("/me/profile-picture", { method: "POST", body: formData });
};

export const changePassword = (body) =>
  request("/me/password", { method: "POST", body });

/* ---------------- Contacts (visitors) ---------------- */

// File field name expected by POST /manager/visitors/import
const VISITORS_IMPORT_FIELD = "file";

// Returns the full response body ({ data, page, limit, total, ... }) so the page can paginate
export const getVisitors = ({ page = 1, limit = 20, search = "", signal } = {}) =>
  request("/agent/visitors", {
    params: { page, limit, offset: (page - 1) * limit, search },
    signal,
  });

// Add Contact: creates the visitor together with a conversation
export const createConversation = (body) =>
  request("/agent/create-conversation", { method: "POST", body });

export const updateVisitor = (body) =>
  request("/agent/visitor/update", { method: "POST", body });

export const importVisitors = (file) => {
  const formData = new FormData();
  formData.append(VISITORS_IMPORT_FIELD, file);
  return request("/manager/visitors/import", { method: "POST", body: formData });
};

/* ---------------- My Calls (agent + manager) ---------------- */

// Also used by this page (defined in "Agent workspace" below):
//  - getAgentDispositions()  -> Disposition dropdown of the Wrap-up panel
//  - getWhatsappTemplates()  -> Template dropdown of "Send WhatsApp Template"
//  - createConversation() and sendTemplate() -> used together by sendTemplateToCaller() below

const CALLS_PATH = "/agent/calls";
const CALLS_MAX_PAGES = 50; // safety stop (5000 calls)

// Returns the full response body ({ data, total, summary, ... }). Row fields are mapped in utils/calls.js (toCall).
export const getCalls = ({ page = 1, limit = 20, search = "", signal } = {}) =>
  request(CALLS_PATH, {
    params: { page, limit, offset: (page - 1) * limit, search },
    signal,
  });

// Loads every call, because the page filters, totals and paginates on the full list.
// 1) plain GET /agent/calls (no params) -> normally returns all rows together with `name` fields
// 2) only if the backend returned fewer rows than `total`, the next pages are fetched and merged
// Returns the raw rows.
export const getAllCalls = async ({ signal } = {}) => {
  const first = await request(CALLS_PATH, { signal });
  const firstList = first?.data ?? first?.calls ?? [];
  if (!Array.isArray(firstList)) return [];

  const seen = new Map();
  firstList.forEach((row) => seen.set(row.id, row));

  const total = Number(first?.total);
  const pageSize = firstList.length;

  for (let page = 2; total && pageSize && seen.size < total && page <= CALLS_MAX_PAGES; page += 1) {
    const body = await getCalls({ page, limit: pageSize, signal });
    const list = body?.data ?? body?.calls ?? [];
    if (!Array.isArray(list)) break;

    let added = 0;
    list.forEach((row) => {
      if (!seen.has(row.id)) {
        seen.set(row.id, row);
        added += 1;
      }
    });
    if (added === 0) break;
  }

  return [...seen.values()];
};

// PUT /agent/calls/:id/disposition (Wrap-up => Save)
// TODO: confirm the body field names with the backend (Network tab => disposition => Payload).
// body: { disposition_id, disposition_code, notes }  (disposition_id: null clears it)
export const updateCallDisposition = (id, body) =>
  request(`${CALLS_PATH}/${id}/disposition`, { method: "PUT", body });


export const sendTemplateToCaller = async ({ name, phone, template }) => {
  const created = await createConversation({ name, phone, email: "" });
  const conversationId = created?.conversationId;
  if (!conversationId) throw new ApiError("Could not open a conversation for this number.");
  return sendTemplate({ conversationId, template });
};


/* ---------------- Manager queues ---------------- */

const QUEUES_PATH = "/manager/queues";

export const getQueues = async ({ signal } = {}) =>
  (await request(QUEUES_PATH, { signal })).data;

export const createQueue = (body) =>
  request(QUEUES_PATH, { method: "POST", body });

export const updateQueue = (id, body) =>
  request(`${QUEUES_PATH}/${id}`, { method: "PUT", body });

export const deleteQueue = (id) =>
  request(`${QUEUES_PATH}/${id}`, { method: "DELETE" });


const NOTIFICATION_MASTERS_PATH = "/manager/notification-masters";

export const getNotificationMasters = async ({ signal } = {}) =>
  (await request(NOTIFICATION_MASTERS_PATH, { signal })).data;

export const createNotificationMaster = (body) =>
  request(NOTIFICATION_MASTERS_PATH, { method: "POST", body });

export const updateNotificationMaster = (id, body) =>
  request(`${NOTIFICATION_MASTERS_PATH}/${id}`, { method: "PUT", body });

// DELETE does not remove it: the backend only disables it (it stays in the list as inactive).
export const deleteNotificationMaster = (id) =>
  request(`${NOTIFICATION_MASTERS_PATH}/${id}`, { method: "DELETE" });



/* ---------------- Manager queue stats ---------------- */

// from / to: "YYYY-MM-DD"; queueId: leave empty for all queues.
// Returns the full response body ({ data, summary, ... }).
export const getQueueStats = ({ from, to, queueId, signal } = {}) =>
  request("/manager/reports/queue-stats", {
    params: { from: from || undefined, to: to || undefined, queue_id: queueId || undefined },
    signal,
  });

/* ---------------- Agent APR report ---------------- */

// startDate / endDate: "YYYY-MM-DD"; userId: agent's user id (empty = all agents).
// Empty values are not sent. Returns the full response body ({ data, summary, ... }).
export const getAgentApr = ({ startDate, endDate, userId, search, limit = 500, signal } = {}) =>
  request("/manager/reports/agent-apr", {
    params: {
      start_date: startDate || undefined,
      end_date: endDate || undefined,
      user_id: userId || undefined,
      search: search || undefined,
      limit,
    },
    signal,
  });

// List of agents (for the Agents filter)
export const getAgents = async ({ signal } = {}) =>
  (await request("/manager/agents", { signal })).data;

/* ---------------- WhatsApp Templates ---------------- */

const WA_TEMPLATES_PATH = "/manager/wa-templates";

// Returns only `.data` (the list of templates)
export const getWaTemplates = async ({ signal } = {}) =>
  (await request(WA_TEMPLATES_PATH, { signal })).data;

// Create modal form -> POST /manager/wa-templates.
// TODO: confirm the field names with the backend; change them here only.
// An image / video / document header is sent as multipart (file field: "header_media"),
// everything else as plain JSON.
export const createWaTemplate = (form) => {
  const payload = {
    name: form.name.trim(),
    language_code: form.language.trim(),
    category: form.category,
    parameter_format: form.parameterFormat,
    header_type: form.headerType,
    header_text: form.headerType === "TEXT" ? form.headerText.trim() : undefined,
    body_text: form.body.trim(),
    body_examples: form.examples, // array of example values, e.g. ["Yash", "ORD123"]
    footer_text: form.footer.trim() || undefined,
    buttons: form.buttons, // [{ type, text, url?, phone_number? }]
  };

  if (form.headerFile) {
    const formData = new FormData();
    Object.entries(payload).forEach(([key, value]) => {
      if (value === undefined) return;
      formData.append(key, typeof value === "object" ? JSON.stringify(value) : value);
    });
    formData.append("header_media", form.headerFile);
    return request(WA_TEMPLATES_PATH, { method: "POST", body: formData });
  }

  return request(WA_TEMPLATES_PATH, { method: "POST", body: payload });
};

// POST /manager/wa-templates/:id/check-quality
export const checkWaTemplateQuality = (id) =>
  request(`${WA_TEMPLATES_PATH}/${id}/check-quality`, { method: "POST" });

// DELETE /manager/wa-templates (the id is sent in the body; change here if the backend expects it elsewhere)
export const deleteWaTemplate = (id) =>
  request(WA_TEMPLATES_PATH, { method: "DELETE", body: { id } });

/* ---------------- WhatsApp Campaigns ---------------- */

const BROADCAST_CAMPAIGNS_PATH = "/manager/broadcast/campaigns";

export const getBroadcastCampaigns = async ({ signal } = {}) =>
  (await request(BROADCAST_CAMPAIGNS_PATH, { signal })).data;

export const createBroadcastCampaign = (body) =>
  request(BROADCAST_CAMPAIGNS_PATH, { method: "POST", body });

/* ---------------- Broadcast Reports & Analytics ---------------- */

const BROADCAST_ANALYTICS_PATH = "/manager/broadcast/analytics";

export const getBroadcastAnalytics = async ({ campaign, from, to, signal } = {}) =>
  (await request(BROADCAST_ANALYTICS_PATH, {
    params: {
      campaign_id: campaign || undefined,
      start_date: from || undefined,
      end_date: to || undefined,
    },
    signal,
  })).data;

/* ---------------- Channel configuration ---------------- */

const CHANNEL_CONFIGS_PATH = "/manager/channel-configs";

// Returns the full response body ({ data, channel_permissions, ... }), because the page needs both lists
export const getChannelConfigs = ({ signal } = {}) =>
  request(CHANNEL_CONFIGS_PATH, { signal });

// One endpoint for every channel: POST /manager/channel-configs/<channel_key>
export const saveChannelConfig = (channelKey, body) =>
  request(`${CHANNEL_CONFIGS_PATH}/${encodeURIComponent(channelKey)}`, { method: "POST", body });

/* ---------------- Email Templates ---------------- */

const EMAIL_TEMPLATES_PATH = "/manager/email-templates";

export const getEmailTemplates = async ({ signal } = {}) =>
  (await request(EMAIL_TEMPLATES_PATH, { signal })).data;

export const updateEmailTemplate = async (id, body) =>
  request(`${EMAIL_TEMPLATES_PATH}/${id}`, { method: "PUT", body });

export const deleteEmailTemplate = async (id) =>
  request(`${EMAIL_TEMPLATES_PATH}/${id}`, { method: "DELETE" });

/* ---------------- File storage configs ---------------- */

const FILE_STORAGE_PATH = "/manager/file-storage-configs";

// Returns only `.data` (the list of storage configs)
export const getFileStorageConfigs = async ({ signal } = {}) =>
  (await request(FILE_STORAGE_PATH, { signal })).data;

// POST /manager/file-storage-configs (Header => Add Storage => Create Storage form => Save Storage).
// Returns the full body ({ ok, message: "FILE_STORAGE_CREATED", data: { id, ... } }).
// body: see toFileStorageCreatePayload() in utils/fileStorage.js (the same fields the backend's own page sends).
export const createFileStorageConfig = (body) =>
  request(FILE_STORAGE_PATH, { method: "POST", body });

// PUT /manager/file-storage-configs/:id
export const updateFileStorageConfig = (id, body) =>
  request(`${FILE_STORAGE_PATH}/${id}`, { method: "PUT", body });

// DELETE /manager/file-storage-configs/:id (Edit Storage => Disable). It does not remove the storage:
// the backend answers { ok, message: "FILE_STORAGE_DISABLED" } and the storage stays in the list as inactive.
export const disableFileStorageConfig = (id) =>
  request(`${FILE_STORAGE_PATH}/${id}`, { method: "DELETE" });


/* ---------------- Email Campaigns ---------------- */

const EMAIL_CAMPAIGNS_PATH = "/manager/email-campaigns";

export const getEmailCampaigns = async ({ signal } = {}) =>
  (await request(EMAIL_CAMPAIGNS_PATH, { signal })).data;

export const deleteEmailCampaign = async (id) =>
  request(`${EMAIL_CAMPAIGNS_PATH}/${id}`, { method: "DELETE" });

export const getEmailCampaignReport = async (id, { signal } = {}) =>
  (await request(`${EMAIL_CAMPAIGNS_PATH}/${id}/report`, { signal })).data;

export const getEmailCampaignRecipients = async (id, { signal } = {}) =>
  (await request(`${EMAIL_CAMPAIGNS_PATH}/${id}/recipients`, { signal })).data;


/* ---------------- Agent workspace ---------------- */

const UPLOAD_TIMEOUT_MS = 120000; // uploads of videos need more than the default 15 seconds

// status: "OPEN" | "CLOSED" | "FOLLOWUP". Returns only `.data` (the conversation list).
export const getAgentInbox = async ({ status, signal } = {}) =>
  (await request("/agent/inbox", { params: { status }, signal })).data;

// filterType: "today" | "week" | "month" | "custom" | "disposition"; dates: "YYYY-MM-DD".
// Empty values are not sent. Returns the conversation list.
export const getDashboardConversations = async ({
  filterType,
  name,
  mobile,
  fromDate,
  toDate,
  disposition,
  signal,
} = {}) => {
  const body = await request("/agent/dashboard/conversations", {
    params: {
      filterType: filterType || undefined,
      name: name || undefined,
      mobile: mobile || undefined,
      from_date: fromDate || undefined,
      to_date: toDate || undefined,
      disposition: disposition || undefined,
    },
    signal,
  });
  return body.data ?? body.conversations ?? [];
};

// Returns only `.data` (the messages of one conversation)
export const getConversationMessages = async (id, { signal } = {}) =>
  (await request(`/conversation/${id}/messages`, { signal })).data;

// All conversations of one visitor (used by the History panel)
export const getConversationsByVisitor = async (visitorId, { signal } = {}) =>
  (await request(`/agent/conversations/by-visitor/${visitorId}`, { signal })).data;

// Agents for the Transfer dropdown
export const getAgentsWithStatus = async ({ signal } = {}) =>
  (await request("/agent/users-with-status", { signal })).data;

// TODO: confirm the body field names with the backend (Network tab => transfer => Payload).
// body: { conversation_id, agent_id, note }
export const transferConversation = (body) =>
  request("/agent/conversation/transfer", { method: "POST", body });

export const closeConversation = (id) =>
  request(`/conversation/${id}/close`, { method: "POST" });

// Dispositions shown in the Chat Options dropdown and the chat list filter (also the My Calls Wrap-up dropdown)
export const getAgentDispositions = async ({ signal } = {}) =>
  (await request("/agent/dispositions", { signal })).data;

// TODO: confirm the body field names with the backend.
// body: { conversation_id, disposition_id, disposition_code }
export const updateConversationDisposition = (body) =>
  request("/agent/update-disposition", { method: "POST", body });

// Queues shown in the Select Queue dropdown (the rows tell whether the agent is logged in to each queue)
export const getAgentQueues = async ({ signal } = {}) =>
  (await request("/agent/queues", { signal })).data;

// POST /agent/queue/login (Login button next to the queue dropdown)
// TODO: confirm the body field names with the backend (Network tab => queue/login => Payload).
// Assumed body: { queue_id }
export const loginQueue = (body) => request("/agent/queue/login", { method: "POST", body });

// POST /agent/queue/logout (Logout button next to the queue dropdown). Assumed body: { queue_id }
export const logoutQueue = (body) => request("/agent/queue/logout", { method: "POST", body });

// Pause codes (the selected code is sent with Pause)
export const getAgentPauseCodes = async ({ signal } = {}) =>
  (await request("/agent/pause-codes", { signal })).data;

// POST /agent/resume (returns the full body so the page can show its message)
export const resumeAgent = (body) => request("/agent/resume", { method: "POST", body });

// POST /agent/pause (returns the full body so the page can show its message).
// TODO: confirm the body field names with the backend. body: { pause_code_id, pause_code }
export const pauseAgent = (body) => request("/agent/pause", { method: "POST", body });

// Approved WhatsApp templates for the "Templates" tab of the attachment panel (also My Calls => Send WhatsApp Template).
// Returns the template list.
export const getWhatsappTemplates = async ({ signal } = {}) => {
  const body = await request("/agent/whatsapp/templates", { signal });
  return body.data ?? body.templates ?? [];
};

// One template by id (used to show a template message that is not in the list above)
export const getWhatsappTemplate = async (id, { signal } = {}) => {
  const body = await request(`/agent/whatsapp/template/${id}`, { signal });
  return body.data ?? body.template ?? body;
};

// TODO: confirm the body field names with the backend (Network tab => send-template => Payload).
export const sendTemplate = ({ conversationId, template }) =>
  request("/agent/send-template", {
    method: "POST",
    body: {
      conversation_id: conversationId,
      template_id: template.id,
      template_name: template.name,
      language_code: template.language,
    },
  });

// Sends a text message: POST on the same URL as the messages GET (/conversation/:id/messages).
// The text is sent as both "body" and "message", because the field name is not confirmed yet.
// If the backend sends text another way (another URL, or a socket), change only this function.
// export const sendTextMessage = ({ conversationId, text }) =>
//   request(`/conversation/${conversationId}/messages`, {
//     method: "POST",
//     body: { message_type: "text", body: text, message: text },
//   });

// Server media list. type: "image" | "video" | "audio" | "document".
// Returns only `.data` (the list of files).
export const getMediaList = async ({ type, signal } = {}) =>
  (await request("/media/list", { params: { type }, signal })).data;

// Storages available for uploads (the default one is used by the page)
export const getFileStorageOptions = async ({ signal } = {}) => {
  const body = await request("/file-storage/options", { signal });
  return body.data ?? body.storages ?? [];
};

// TODO: confirm the form field names with the backend (Network tab => upload-media => Payload).
const UPLOAD_MEDIA_FIELD = "file";

// Uploads a photo / video / audio / document / voice note picked in the chat. The backend sends it
// to the conversation. The text fields are appended BEFORE the file, because servers that read the
// form while the file is streaming (multer) only see the fields that came first.
export const uploadAgentMedia = (file, { conversationId, kind, storageId, folder } = {}) => {
  const formData = new FormData();
  if (conversationId != null) formData.append("conversation_id", conversationId);
  if (kind) formData.append("media_type", kind);
  if (storageId != null) formData.append("storage_id", storageId);
  if (folder) formData.append("folder", folder);
  formData.append(UPLOAD_MEDIA_FIELD, file);
  return request("/agent/upload-media", { method: "POST", body: formData, timeout: UPLOAD_TIMEOUT_MS });
};

// Sends a file that is already stored on the server (Server Photo / Video / Audio / Document).
// TODO: confirm the URL and field names (select a server file in the backend UI => Network tab => Payload).
export const sendServerMedia = ({ conversationId, item }) => {
  const formData = new FormData();
  formData.append("conversation_id", conversationId);
  formData.append("media_type", item.kind);
  formData.append("file_path", item.url);
  formData.append("file_name", item.name);
  formData.append("mime_type", item.mime ?? "");
  return request("/agent/upload-media", { method: "POST", body: formData });
};

/* ---------------- Manager flows (Flow Designer + All Workflows) ---------------- */

const FLOWS_PATH = "/manager/flows";

// The backend sends the list as both `data` and `flows`; this returns just the list.
// Row fields are mapped in utils/flows.js (toFlow) and utils/workflows.js (toWorkflow).
export const getFlows = async ({ signal } = {}) => {
  const body = await request(FLOWS_PATH, { signal });
  return body.data ?? body.flows ?? [];
};

// Returns only `.data` (one flow row). Fields are mapped in utils/flows.js (toFlow).
export const getFlowById = async (id, { signal } = {}) =>
  (await request(`${FLOWS_PATH}/${id}`, { signal })).data;

// POST /manager/flows (Flow Designer => first Save of a new workflow).
// body: see toFlowPayload() in utils/flows.js. Answers { ok, data: { id, name, ... } }; returns the full body.
export const createFlow = (body) => request(FLOWS_PATH, { method: "POST", body });

// PUT /manager/flows/:id (Flow Designer => Save of an existing workflow). body: see toFlowPayload()
export const updateFlow = (id, body) => request(`${FLOWS_PATH}/${id}`, { method: "PUT", body });

// DELETE /manager/flows/:id (All Workflows => Delete). Answers { ok, message: "FLOW_DELETED" }.
export const deleteFlow = (id) => request(`${FLOWS_PATH}/${id}`, { method: "DELETE" });


/* ---------------- Manager conversations ---------------- */

const MANAGER_CONVERSATIONS_PATH = "/manager/conversations";

// filter: "OPEN" | "QUEUED" | "CLOSED". Returns the conversation list.
export const getManagerConversations = async ({ filter, signal } = {}) => {
  const body = await request(MANAGER_CONVERSATIONS_PATH, { params: { filter }, signal });
  return body.data ?? body.conversations ?? [];
};

// Returns only `.data` (the messages of one conversation)
export const getManagerConversationMessages = async (id, { signal } = {}) =>
  (await request(`/manager/conversation/${id}/messages`, { signal })).data;

// POST /manager/conversation/:id/assign  body: { agentId }  => { ok, message: "CONVERSATION_ASSIGNED" }
export const assignManagerConversation = (id, agentId) =>
  request(`/manager/conversation/${id}/assign`, { method: "POST", body: { agentId } });

// POST /manager/conversation/:id/close  => { ok, message: "CONVERSATION_CLOSED" }
export const closeManagerConversation = (id) =>
  request(`/manager/conversation/${id}/close`, { method: "POST" });


/* =====================================================================
 * services/api.js me ADD karna hai (My Calls wale section ke neeche,
 * "Manager queues" se pehle). My Calls ke functions ko touch nahi karna.
 * ===================================================================== */

/* ---------------- Call Report (manager) ---------------- */

const CALL_REPORT_PATH = "/manager/calls";
const CALL_REPORT_FIRST_LIMIT = 100; // first request asks for 100 rows at once
const CALL_REPORT_MAX_PAGES = 50; // safety stop
export const getCallReport = ({ page = 1, limit = 20, search = "", signal } = {}) =>
  request(CALL_REPORT_PATH, {
    params: { page, limit, offset: (page - 1) * limit, search },
    signal,
  });


export const getAllCallReport = async ({ signal } = {}) => {
  const first = await getCallReport({ page: 1, limit: CALL_REPORT_FIRST_LIMIT, signal });
  const firstList = first?.data ?? first?.calls ?? [];
  if (!Array.isArray(firstList)) return [];

  const seen = new Map();
  firstList.forEach((row) => seen.set(row.id, row));

  const total = Number(first?.total) || 0;
  const pageSize = firstList.length;

  for (let page = 2; total && pageSize && seen.size < total && page <= CALL_REPORT_MAX_PAGES; page += 1) {
    const body = await getCallReport({ page, limit: pageSize, signal });
    const list = body?.data ?? body?.calls ?? [];
    if (!Array.isArray(list)) break;

    let added = 0;
    list.forEach((row) => {
      if (!seen.has(row.id)) {
        seen.set(row.id, row);
        added += 1;
      }
    });
    if (added === 0) break;
  }

  return [...seen.values()];
};


/* ---------------- Manager softphone (SIP) accounts ---------------- */

const SIP_PATH = "/manager/sip";

// Returns only `.data` (the list of accounts). Row fields are mapped in utils/softphone.js (toSipAccount).
export const getSipAccounts = async ({ signal } = {}) =>
  (await request(`${SIP_PATH}/accounts`, { signal })).data;

// Recent registration attempts (newest first). Row fields are mapped in utils/softphone.js (toSipLog).
export const getSipLog = async ({ limit = 25, signal } = {}) =>
  (await request(`${SIP_PATH}/log`, { params: { limit }, signal })).data;

// POST /manager/sip/accounts (Add account => Save). Answers { ok, message: "SIP_ACCOUNT_CREATED", data }.
// body: see toSipPayload() in utils/softphone.js
export const createSipAccount = (body) => request(`${SIP_PATH}/accounts`, { method: "POST", body });

// PUT /manager/sip/accounts/:id (Edit => Save, and Enable). Answers { ok, message: "SIP_ACCOUNT_UPDATED", data }.
export const updateSipAccount = (id, body) => request(`${SIP_PATH}/accounts/${id}`, { method: "PUT", body });

// DELETE /manager/sip/accounts/:id (Disable). It does not remove the account: the backend answers
// { ok, message: "SIP_ACCOUNT_DISABLED" } and the account stays in the list as Disabled.
export const disableSipAccount = (id) => request(`${SIP_PATH}/accounts/${id}`, { method: "DELETE" });