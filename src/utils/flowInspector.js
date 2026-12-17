// Which fields the Inspector shows for every card type of the Flow Designer.
// key      : field name inside the card data (same names as the flow JSON)
// type     : text | textarea | number | checkbox | select | optionList | stringList
// show(d)  : optional, the field is shown only when it returns true
// hint     : optional help text under the field (string or function of the card data)

export const KIND_LABELS = {
  message: "Message",
  question: "Question",
  choice: "Choice",
  openai: "OpenAI",
  gemini: "Gemini",
  prompt: "Prompt",
  set_variable: "Set Variable",
  webhook: "Webhook",
  whatsapp: "WhatsApp",
  notification: "Notification",
  flow_switch: "Go To Flow",
  email_send: "Email Send",
  email_template: "Email Template",
  handoff: "Handoff",
};

/* ---------------- OpenAI / Gemini share the same keyword hand off settings ---------------- */
const whenHolding = (d) => Boolean(d.handoffOnMatch);

const AI_HANDOFF_FIELDS = [
  { key: "triggerWords", label: "Trigger words (comma separated)", type: "text", placeholder: "transfer,agent,human" },
  {
    key: "handoffOnMatch",
    label: "Hold conversation & hand off on keyword",
    type: "checkbox",
    hint: (d) =>
      d.handoffOnMatch
        ? "The card keeps answering until the customer says a trigger word, then asks them to confirm before leaving via Matched."
        : "Off: the card answers once and follows Next. Turn on to let it hold a conversation.",
  },
  {
    key: "confirmBeforeHandoff",
    label: "Ask the customer to confirm first",
    type: "checkbox",
    defaultValue: true,
    show: whenHolding,
    hint: "Off means a single trigger word transfers them immediately, even if they only mentioned it in passing.",
  },
  {
    key: "confirmText",
    label: "Confirm prompt",
    type: "textarea",
    rows: 2,
    show: whenHolding,
    placeholder: "Would you like me to connect you to a support agent? Please reply YES or NO.",
  },
  {
    key: "cancelText",
    label: "Declined message",
    type: "textarea",
    rows: 2,
    show: whenHolding,
    placeholder: "No problem, I'll carry on helping. What would you like to know?",
  },
  { key: "confirmYes", label: "Counts as yes", type: "text", show: whenHolding, placeholder: "yes, y, ok, sure, confirm" },
  { key: "confirmNo", label: "Counts as no", type: "text", show: whenHolding, placeholder: "no, n, cancel, not now" },
];

/* ---------------- WhatsApp: fields depend on the WhatsApp kind ---------------- */
const waKind = (d) => d.waKind || "text";
const whenWa = (...kinds) => (d) => kinds.includes(waKind(d));

const WA_KINDS = [
  { value: "text", label: "Text" },
  { value: "template", label: "Template" },
  { value: "media", label: "Media" },
  { value: "buttons", label: "Buttons" },
  { value: "list", label: "List" },
  { value: "flow", label: "Native flow" },
  { value: "location", label: "Location" },
  { value: "contact", label: "Contact" },
];

/* ---------------- Handoff ---------------- */
const handoffMode = (d) => String(d.mode || "AUTO_ASSIGN").toUpperCase();
const whenQueue = (d) => handoffMode(d) === "QUEUE";
const whenSticky = (d) => Boolean(d.stickyAgent);

export const INSPECTOR_FIELDS = {
  message: [{ key: "text", label: "Text", type: "textarea", rows: 4, placeholder: "Message to send" }],

  question: [
    { key: "text", label: "Question", type: "textarea", rows: 4, placeholder: "Your question?" },
    { key: "saveAs", label: "Save answer as (key)", type: "text", placeholder: "answer" },
  ],

  choice: [
    { key: "text", label: "Prompt text", type: "textarea", rows: 3, placeholder: "Choose an option" },
    { key: "saveAs", label: "Save choice as (key)", type: "text", placeholder: "choice" },
    { key: "choices", label: "Choices", type: "optionList", itemLabel: "Choice", addLabel: "Add choice" },
  ],

  openai: [
    { key: "model", label: "Model", type: "text", placeholder: "gpt-4.1-mini" },
    { key: "temperature", label: "Temperature", type: "number", step: 0.1, min: 0, max: 2 },
    { key: "max_output_tokens", label: "Max output tokens", type: "number", min: 1 },
    { key: "saveAs", label: "Save output as (key)", type: "text", placeholder: "ai_reply" },
    { key: "persona", label: "Persona (instructions)", type: "textarea", rows: 6, placeholder: "You are a helpful support assistant." },
    { key: "promptTemplate", label: "Prompt template", type: "textarea", rows: 4, placeholder: "User: {{last_user_message}}" },
    ...AI_HANDOFF_FIELDS,
  ],

  gemini: [
    { key: "model", label: "Model", type: "text", placeholder: "gemini-1.5-flash" },
    { key: "saveAs", label: "Save output as (key)", type: "text", placeholder: "ai_reply" },
    { key: "promptTemplate", label: "Prompt template", type: "textarea", rows: 5, placeholder: "User: {{last_user_message}}" },
    ...AI_HANDOFF_FIELDS,
  ],

  prompt: [
    { key: "promptTemplate", label: "Prompt template", type: "textarea", rows: 6, placeholder: "Build prompt from flow variables" },
    { key: "saveAs", label: "Save as (key)", type: "text", placeholder: "prompt" },
  ],

  set_variable: [
    { key: "key", label: "Key", type: "text", placeholder: "variable_key" },
    { key: "value", label: "Value", type: "text", placeholder: "value or {{variable}}" },
  ],

  webhook: [
    { key: "method", label: "Method", type: "select", options: ["GET", "POST", "PUT", "PATCH", "DELETE"], defaultValue: "POST" },
    { key: "url", label: "URL", type: "text", placeholder: "https://example.com/webhook" },
    { key: "saveAs", label: "Save response as (key)", type: "text", placeholder: "webhook_response" },
  ],

  whatsapp: [
    { key: "waKind", label: "WhatsApp message type", type: "select", options: WA_KINDS, defaultValue: "text" },
    {
      key: "text",
      label: "Message text",
      type: "textarea",
      rows: 4,
      show: whenWa("text", "media", "buttons", "list", "flow", "location", "contact"),
    },

    // template
    { key: "templateName", label: "Template name", type: "text", show: whenWa("template") },
    { key: "languageCode", label: "Language code", type: "text", placeholder: "en_US", show: whenWa("template") },
    {
      key: "headerType",
      label: "Header type",
      type: "select",
      options: ["NONE", "TEXT", "IMAGE", "VIDEO", "DOCUMENT"],
      defaultValue: "NONE",
      show: whenWa("template"),
    },
    {
      key: "headerText",
      label: "Header text",
      type: "text",
      show: (d) => waKind(d) === "template" && String(d.headerType || "").toUpperCase() === "TEXT",
    },
    {
      key: "defaultHeaderMediaUrl",
      label: "Header image URL",
      type: "text",
      show: (d) => waKind(d) === "template" && String(d.headerType || "").toUpperCase() === "IMAGE",
    },
    { key: "bodyText", label: "Body text", type: "textarea", rows: 4, show: whenWa("template") },
    {
      key: "bodyParamsText",
      label: "Body parameters (comma separated)",
      type: "text",
      placeholder: "Yash, ORD123",
      hint: "Replaces {{1}}, {{2}} ... in the body text.",
      show: whenWa("template"),
    },
    { key: "footerText", label: "Footer text", type: "text", show: whenWa("template") },

    // media
    {
      key: "mediaType",
      label: "Media type",
      type: "select",
      options: [
        { value: "", label: "Select type" },
        { value: "image", label: "Image" },
        { value: "video", label: "Video" },
        { value: "document", label: "Document" },
        { value: "audio", label: "Audio" },
      ],
      show: whenWa("media"),
    },

    // buttons / list
    { key: "options", label: "Options", type: "optionList", itemLabel: "Option", addLabel: "Add option", show: whenWa("buttons", "list") },

    // native flow
    { key: "flowId", label: "Flow ID", type: "text", show: whenWa("flow") },
    { key: "flowName", label: "Flow name", type: "text", show: whenWa("flow") },
    { key: "flowCta", label: "Button text (CTA)", type: "text", placeholder: "Open", show: whenWa("flow") },
    { key: "screen", label: "Screen", type: "text", show: whenWa("flow") },
  ],

  notification: [
    {
      key: "target",
      label: "Send to",
      type: "select",
      options: [
        { value: "assigned_agent", label: "Assigned agent" },
        { value: "all_agents", label: "All agents" },
        { value: "managers", label: "Managers" },
        { value: "admins", label: "Admins" },
        { value: "conversation", label: "Conversation room" },
      ],
      defaultValue: "assigned_agent",
    },
    { key: "title", label: "Title", type: "text", placeholder: "Flow notification" },
    { key: "message", label: "Message", type: "textarea", rows: 3 },
  ],

  flow_switch: [
    { key: "targetFlowName", label: "Target flow", type: "text", placeholder: "Select target flow" },
    { key: "text", label: "Message", type: "textarea", rows: 3, placeholder: "Switch conversation to another flow" },
  ],

  email_send: [
    { key: "subject", label: "Subject", type: "text", placeholder: "Re: (thread subject)", hint: "Leave empty to reply as \"Re: <thread subject>\"." },
    { key: "text", label: "Plain text body", type: "textarea", rows: 4 },
    { key: "body_html", label: "HTML body", type: "textarea", rows: 5 },
  ],

  email_template: [
    { key: "templateName", label: "Template name", type: "text", placeholder: "Select a template" },
    { key: "bodyParams", label: "Merge parameters", type: "stringList", itemLabel: "Parameter", addLabel: "Add parameter" },
  ],

  handoff: [
    { key: "text", label: "Message", type: "textarea", rows: 3, placeholder: "Connecting you to agent…" },
    {
      key: "mode",
      label: "Mode",
      type: "select",
      options: [
        { value: "AUTO_ASSIGN", label: "Auto assign" },
        { value: "QUEUE", label: "Queue" },
        { value: "OPEN", label: "Open (manual pickup)" },
      ],
      defaultValue: "AUTO_ASSIGN",
    },
    { key: "queueName", label: "Queue name", type: "text", show: whenQueue },
    { key: "queueCode", label: "Queue code", type: "text", show: whenQueue },
    { key: "queueId", label: "Queue ID", type: "text", show: whenQueue },
    { key: "queuePriority", label: "Priority (1 to 10)", type: "number", min: 1, max: 10 },
    { key: "stickyAgent", label: "Sticky agent", type: "checkbox" },
    { key: "stickyFallbackType", label: "Sticky fallback type", type: "text", placeholder: "NORMAL", show: whenSticky },
    { key: "fallbackQueueName", label: "Fallback queue name", type: "text", show: whenSticky },
    { key: "fallbackQueueCode", label: "Fallback queue code", type: "text", show: whenSticky },
    { key: "fallbackQueueId", label: "Fallback queue ID", type: "text", show: whenSticky },
    { key: "fallbackAgentName", label: "Fallback agent name", type: "text", show: whenSticky },
    { key: "fallbackAgentId", label: "Fallback agent ID", type: "text", show: whenSticky },
  ],
};