import whatsappIcon from "../assets/whats.png";
import whatsappIconActive from "../assets/whatsapp-active.png";
import emailIcon from "../assets/Button.png";
import emailIconActive from "../assets/Button-active.png";
import openaiIcon from "../assets/Button__5_.png";
import openaiIconActive from "../assets/Button__5_-active.png";
import instagramIcon from "../assets/Button__1_.png";
import instagramIconActive from "../assets/Button__1_-active.png";
import facebookIcon from "../assets/Button__2_.png";
import facebookIconActive from "../assets/Button__2_-active.png";
import telegramIcon from "../assets/Button__3_.png";
import telegramIconActive from "../assets/Button__3_-active.png";
import webchatIcon from "../assets/Button__4_.png";
import webchatIconActive from "../assets/Button__4_-active.png";

/* ---------- Field helpers ---------- */
const field = (name, label, placeholder = "", extra = {}) => ({ name, label, placeholder, ...extra });
const setting = (name, label, placeholder, extra) => field(name, label, placeholder, { target: "settings", ...extra });
const secret = (name, label, placeholder, extra) => field(name, label, placeholder, { type: "password", ...extra });
const settingSecret = (name, label, placeholder, extra) => setting(name, label, placeholder, { type: "password", ...extra });
const select = (name, label, options, extra) => setting(name, label, "", { type: "select", options, ...extra });
const color = (name, label, placeholder, extra) => setting(name, label, placeholder, { type: "color", ...extra });
const opt = (value, label) => ({ value, label });

const NOTES = setting("notes", "Notes", "Internal Notes");
const SECURE = [opt("false", "STARTTLS / false"), opt("true", "TLS / true")];

const base = (name, provider) => [
  field("channel_name", "Channel Name", name),
  field("provider", "Provider", provider),
];

// Webhook block used by Email, OpenAI, Facebook and Telegram
const webhook = () => ({
  title: "Webhook",
  fields: [
    field("webhook_url", "Webhook URL", "https://domain.com/api/webhook"),
    field("webhook_challenge", "Webhook Challenge", "Challenge / verify value"),
    setting("api_version", "API Version", "v21.0"),
    setting("allowed_domains", "Allowed Domains", "example.com, app.example.com"),
  ],
});

const icon = (normal, active) => ({ normal, active });

/* ---------- Channel schemas ---------- */
const CHANNELS = {
  whatsapp: {
    name: "Whatsapp",
    subtitle: "Meta, Whatsapp, CloudAPI",
    icon: icon(whatsappIcon, whatsappIconActive),
    fields: [
      ...base("WhatsApp", "Meta WhatsApp Cloud API"),
      field("phone_number", "Phone Number", "+91XXXXXXXXXX"),
      field("phone_number_id", "Phone Number ID", "Enter phone number ID"),
      field("business_account_id", "Business Account ID", "Enter business account ID"),
      field("api_base_url", "API Base URL", "https://graph.facebook.com/v21.0"),
      secret("access_token", "Access Token", "Enter access token"),
      secret("verify_token", "Verify Token", "Enter verify token"),
      secret("app_secret", "App Secret", "Enter app secret"),
    ],
    sections: [
      {
        title: "Webhook",
        fields: [
          field("webhook_url", "Webhook URL", "Enter webhook URL"),
          field("webhook_challenge", "Webhook Challenge", "Enter webhook challenge"),
          setting("api_version", "API Version", "v21.0"),
        ],
      },
    ],
  },

  email: {
    name: "Email",
    subtitle: "SMS, Email",
    icon: icon(emailIcon, emailIconActive),
    fields: [
      ...base("Email", "SMTP Email"),
      field("username", "Username / Handle", "@brand"),
      field("api_base_url", "API Base URL", "https://graph.facebook.com/v21.0"),
    ],
    sections: [
      webhook(),
      {
        title: "Email SMTP Master",
        fields: [
          setting("smtp_host", "SMTP Host", "smtp.gmail.com"),
          setting("smtp_port", "SMTP Port", "587"),
          select("smtp_secure", "Secure", SECURE),
          setting("smtp_user", "SMTP User", "user@gmail.com"),
          settingSecret("smtp_password", "SMTP Password", "Enter password"),
          setting("from_email", "From Email", "support@yourcompany.com"),
          setting("from_name", "From Name", "Support Team"),
        ],
      },
      {
        title: "Email Inbound (Webhook)",
        description:
          "Point your provider's inbound route at your inbound URL. Only Mailgun signs its requests; for SendGrid and Postmark the URL token is the only protection, so treat that URL as a secret.",
        fields: [
          select("inbound_provider", "Provider", [
            opt("", "Disabled"), opt("mailgun", "Mailgun"), opt("sendgrid", "SendGrid"), opt("postmark", "Postmark"),
          ]),
          setting("inbound_address", "Inbound Address", "support@yourdomain.com", {
            hint: "Mail sent here is routed to this tenant. Required for inbound.",
          }),
          settingSecret("inbound_signing_key", "Signing Key", "Mailgun signing key", {
            showWhen: { name: "inbound_provider", value: "mailgun" },
          }),
        ],
      },
      {
        title: "Email IMAP (Inbound)",
        description:
          "Optional. Enable IMAP polling only for mailboxes whose MX records can't be pointed at the provider. Duplicates are discarded by Message-ID.",
        fields: [
          select("imap_enabled", "Polling", [opt("false", "Disabled"), opt("true", "Enabled")]),
          setting("imap_host", "IMAP Host", "imap.gmail.com"),
          setting("imap_port", "IMAP Port", "993"),
          select("imap_secure", "Secure", [opt("true", "TLS / true"), opt("false", "STARTTLS / false")]),
          setting("imap_user", "IMAP User", "user@gmail.com"),
          settingSecret("imap_password", "IMAP Password", "Enter password"),
          setting("imap_folder", "Folder", "INBOX"),
          setting("self_mail_reply", "Reply To Mail From This Address", "Leave blank for the default wording", {
            type: "textarea",
            span: 3,
            hint: "Sent once when a message arrives from one of this tenant's own addresses. No flow runs and the conversation is closed.",
          }),
        ],
      },
    ],
  },

  openai: {
    name: "OpenAI",
    subtitle: "Open AI, API",
    icon: icon(openaiIcon, openaiIconActive),
    fields: [...base("OpenAI", "OpenAI API"), secret("access_token", "API Key", "Enter API key")],
    sections: [
      webhook(),
      {
        title: "OpenAI Integration Master",
        description: "Add tenant OpenAI credentials and default model settings for AI flow nodes.",
        fields: [
          setting("default_model", "Default Model", "gpt-4.1-mini"),
          setting("organization_id", "Organization ID", "Optional org ID"),
          setting("project_id", "Project ID", "Optional project ID"),
          setting("monthly_token_budget", "Monthly Token Budget", "1000000"),
          setting("alert_threshold_percent", "Alert Threshold %", "80"),
        ],
        footnote: "Usage is calculated from OpenAI calls made by this CRM after logging is enabled.",
      },
    ],
  },

  instagram: {
    name: "Instagram",
    subtitle: "Meta, Instagram, Messaging",
    icon: icon(instagramIcon, instagramIconActive),
    fields: [
      ...base("Instagram", "Meta Instagram Messaging"),
      field("username", "Username / Handle", "@yourbrand"),
      field("page_id", "Page ID", "Enter page ID"),
      field("app_id", "App ID", "Enter app ID"),
      field("api_base_url", "API Base URL", "https://graph.facebook.com/v24.0"),
      secret("access_token", "Access Token", "Enter access token"),
    ],
    sections: [
      {
        title: "Instagram Direct Messages",
        fields: [
          setting("ig_user_id", "Instagram Business Account ID", "Enter business account ID", {
            hint: "Not the @handle. Found in Meta Business Suite. Inbound DMs are matched on this value, so it must be exact.",
          }),
          setting("ig_api_version", "Graph API Version", "v23.0"),
          setting("ig_webhook_id", "Webhook Account ID", "Comma-separated ids", {
            hint: "List all candidate ids, comma-separated. If your server log shows [instagram:webhook:unrouted] with an id, add that one.",
          }),
        ],
        groups: [
          {
            title: "Webhook",
            fields: [
              field("webhook_url", "Callback URL", "Enter callback URL", {
                span: 3,
                hint: "Paste this into the Meta app under Instagram → Webhooks and subscribe to the messages field.",
              }),
              secret("verify_token", "Verify Token", "Enter verify token", {
                hint: "You invent this, then type the same value into Meta's Verify Token box.",
              }),
              secret("app_secret", "App Secret", "Enter app secret", {
                span: 2,
                hint: "Every incoming POST is signed with this. Without it, anyone who learns the URL could post fake DMs.",
              }),
              field("webhook_challenge", "Webhook Challenge", "Enter challenge"),
            ],
          },
        ],
        footnote: "Instagram only permits replying within 24 hours of the customer's last message, and only to people who messaged you first.",
      },
    ],
  },

  facebook: {
    name: "Facebook",
    subtitle: "Meta, Messenger, Platform",
    icon: icon(facebookIcon, facebookIconActive),
    fields: [
      ...base("Facebook Messenger", "Meta Messenger Platform"),
      field("page_id", "Page / Account ID", "Facebook page or Instagram account ID"),
      field("username", "Username / Handle", "@yourbrand"),
      field("app_id", "App ID", "Enter app ID"),
      field("api_base_url", "API Base URL", "https://graph.facebook.com/v24.0"),
      secret("access_token", "Access Token", "Enter access token"),
      secret("verify_token", "Verify Token", "Webhook verify token"),
      secret("app_secret", "App Secret", "Enter app secret"),
    ],
    sections: [
      webhook(),
      {
        title: "Facebook Messenger",
        fields: [
          setting("fb_api_version", "Graph API Version", "v23.0"),
          setting("fb_webhook_id", "Webhook Page ID", "Leave blank if same as Page ID", {
            hint: "You can list several ids, comma-separated. If your server log shows [messenger:webhook:unrouted] with an id, add that one.",
          }),
        ],
        groups: [
          {
            title: "Webhook",
            fields: [
              // read-only: built from tenant_id, never saved
              field("callback_url", "Callback URL", "", {
                span: 3,
                readOnly: true,
                hint: "Paste this into the Meta app under Messenger → Webhooks, subscribe to messages, and also call POST /{page-id}/subscribed_apps.",
              }),
            ],
          },
        ],
        footnote: "Messenger only permits a standard reply within 24 hours of the customer's last message. In Development mode, only people with a role on the app generate message events.",
      },
    ],
  },

  telegram: {
    name: "Telegram",
    subtitle: "Telegram, Bot API",
    icon: icon(telegramIcon, telegramIconActive),
    fields: [
      ...base("Telegram", "Telegram Bot API"),
      field("username", "Username / Handle", "@your_bot"),
      field("api_base_url", "API Base URL", "https://api.telegram.org"),
      secret("bot_token", "Bot Token", "Enter bot token"),
    ],
    sections: [webhook()],
  },

  web_chat: {
    name: "Website Widget",
    subtitle: "Web Chat",
    icon: icon(webchatIcon, webchatIconActive),
    fields: [],
    sections: [
      {
        title: "Website Widget",
        fields: [
          setting("allowed_domains", "Allowed Domains", "https://example.com, http://localhost:5174"),
          setting("widget_title", "Widget Title", "Chat with Us"),
          setting("button_text", "Button Text", "Chat"),
          setting("primary_color", "Primary Color", "#0A6BFB"),
          setting("logo_url", "Logo URL", "https://example.com/logo.png"),
          setting("widget_base_url", "Widget Base URL", "https://omniai.foneswitch.com"),
          setting("socket_url", "Socket URL", "Defaults to Widget Base URL"),
          setting("welcome_message", "Welcome Message", "Hello! How can we help you?"),
          setting("queued_message", "Queued Message", "Assigning you an agent, please wait"),
          setting("assigned_message", "Assigned Message", "An agent has joined the chat."),
          setting("closed_message", "Closed Message", "This chat has been closed."),
        ],
      },
      {
        title: "Appearance",
        description: "Every field is optional. Leave one blank to keep the widget's default.",
        groups: [
          {
            title: "Launcher",
            fields: [
              select("launcher_style", "Launcher Style", [opt("", "Default"), opt("avatar", "Avatar with caption")]),
              setting("launcher_label", "Caption", "Caption"),
              setting("launcher_size", "Launcher Size", "60"),
              select("position", "Screen Position", [opt("right", "Bottom right (default)"), opt("left", "Bottom left")]),
            ],
          },
          {
            title: "Colours",
            fields: [
              color("primary_color", "Brand", "#0A6BFB", { id: "brand_color" }),
              color("primary_contrast", "On Brand (text)", "#ffffff"),
              color("surface_color", "Panel Background", "#ffffff"),
              color("surface_raised_color", "Input / Header Background", "#ffffff"),
              color("border_color", "Borders", "#e5e7eb"),
              color("text_color", "Text", "#111111"),
              color("muted_text_color", "Muted Text", "#6b7280"),
              color("agent_bubble_bg", "Agent Bubble", "#ffffff"),
              color("agent_bubble_text", "Agent Bubble Text", "#111111"),
              color("visitor_bubble_bg", "Visitor Bubble", "#0A6BFB"),
              color("visitor_bubble_text", "Visitor Bubble Text", "On-brand colour"),
            ],
          },
          {
            title: "Size & Type",
            fields: [
              setting("radius", "Corner Radius", "18"),
              setting("panel_width", "Panel Width", "360"),
              setting("panel_height", "Panel Height", "520"),
              setting("offset_x", "Edge Offset X", "24"),
              setting("offset_y", "Edge Offset Y", "24"),
              setting("font_family", "Font Family", "Inter, system-ui, sans-serif"),
              setting("font_size", "Base Font Size", "13"),
              setting("z_index", "Stack Order (z-index)", "2147483000"),
            ],
          },
          {
            title: "Wording",
            fields: [
              setting("form_intro", "Form Intro", "Shown above the name/phone/email fields"),
              setting("start_button_text", "Start Button Text", "Start Chat"),
              setting("name_placeholder", "Name Placeholder", "Your name"),
              setting("phone_placeholder", "Phone Placeholder", "Phone"),
              setting("email_placeholder", "Email Placeholder", "Email"),
              setting("composer_placeholder", "Composer Placeholder", "Type a message..."),
            ],
          },
          {
            title: "Behaviour",
            fields: [
              setting("auto_open", "Open the panel automatically on page load", "", { type: "checkbox" }),
              setting("auto_open_delay_ms", "Auto-open Delay (ms)", "0"),
            ],
          },
          {
            title: "Custom CSS",
            fields: [setting("custom_css", "Custom CSS", "/* widget styles */", { type: "textarea", span: 3 })],
          },
        ],
      },
    ],
  },
};

const CHANNEL_ORDER = Object.keys(CHANNELS);

/* ---------- Helpers ---------- */
export const allFields = (channel) => [
  ...channel.fields,
  ...channel.sections.flatMap((s) => [...(s.fields ?? []), ...(s.groups ?? []).flatMap((g) => g.fields)]),
  NOTES,
];

const readValue = (item, raw) => String((item.target === "settings" ? raw.settings?.[item.name] : raw[item.name]) ?? "");

function toChannel(key, raw, res) {
  const schema = CHANNELS[key];
  const channel = {
    id: key,
    name: schema.name,
    subtitle: schema.subtitle,
    icon: schema.icon,
    active: Boolean(raw.is_active),
    configName: raw.channel_name || schema.name,
    configSubtitle: raw.provider || schema.subtitle,
    fields: schema.fields,
    sections: schema.sections,
    notes: NOTES,
    raw,
    values: {},
    secretSet: {},
  };

  for (const item of allFields(channel)) {
    const current = readValue(item, raw);
    channel.values[item.name] = current;
    if (item.type === "password") channel.secretSet[item.name] = current !== "";
  }

  const origin = "https://omniai.foneswitch.com";
  if (key === "facebook") {
    channel.values.callback_url = `${origin}/api/messenger/webhook/${raw.tenant_id}`;
  }
  if (key === "web_chat") {
    const widgetKey = res.widget_key || raw.widget_key || "";
    const widgetUrl = (raw.settings?.widget_base_url || origin).replace(/\/+$/, "");
    channel.sections = [
      ...schema.sections,
      {
        title: "Website Widget Plugin Code",
        description: "Paste this before the closing </body> tag.",
        plugin: {
          key: widgetKey,
          code: widgetKey ? `<script async src="${widgetUrl}/widget/widget.js?key=${widgetKey}"></script>` : "",
        },
      },
    ];
  }
  return channel;
}

/** GET /manager/channel-configs */
export function mapChannelConfigs(res) {
  const allowed = new Set(
    (res?.channel_permissions ?? []).filter((p) => p.is_allowed).map((p) => p.channel_key)
  );
  const byKey = new Map((res?.data ?? []).map((item) => [item.channel_key, item]));

  return CHANNEL_ORDER.filter((key) => byKey.has(key) && (allowed.size === 0 || allowed.has(key))).map((key) =>
    toChannel(key, byKey.get(key), res)
  );
}

/** POST /manager/channel-configs/:channel_key (blank secrets keep their saved values) */
export function buildSaveBody(channel, values, active) {
  const { raw } = channel;
  const body = {
    channel_name: values.channel_name?.trim() || raw.channel_name || channel.configName,
    provider: values.provider?.trim() || raw.provider || channel.configSubtitle,
    is_active: active,
  };
  const settings = { ...(raw.settings ?? {}) };

  for (const item of allFields(channel)) {
    const typed = values[item.name] ?? "";
    if (item.readOnly || (item.type === "password" && typed === "")) continue;
    if (item.name === "channel_name" || item.name === "provider") continue;

    const next = item.type === "password" ? typed : typed.trim();
    if (item.target === "settings") settings[item.name] = next;
    else body[item.name] = next;
  }

  body.settings = settings;
  return body;
}