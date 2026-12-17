import {
  FileText,
  List,
  MapPin,
  MessageCircle,
  MessageSquare,
  MousePointerClick,
  Paperclip,
  User,
  Workflow,
} from "lucide-react";
import NodeShell, { OutputPorts } from "./NodeShell";
import "./WhatsAppNode.css";

const MEDIA_HEADER_TYPES = ["IMAGE", "VIDEO", "DOCUMENT"];

const META = {
  text: { title: "WA Text", sub: "message", Icon: MessageSquare },
  template: { title: "WA Template", sub: "approved template", Icon: FileText },
  media: { title: "WA Media", sub: "image/video/document", Icon: Paperclip },
  buttons: { title: "WA Buttons", sub: "quick replies", Icon: MousePointerClick },
  list: { title: "WA List", sub: "interactive list", Icon: List },
  flow: { title: "WA Flow", sub: "native form", Icon: Workflow },
  location: { title: "WA Location", sub: "location share", Icon: MapPin },
  contact: { title: "WA Contact", sub: "contact card", Icon: User },
};

// One node type, eight WhatsApp message shapes (data.waKind), with a live
// preview for approved templates. Buttons / List get one output per option.
export default function WhatsAppNode({ id, data = {}, selected }) {
  const type = data.waKind || "text";
  const meta = META[type] ?? { title: "WhatsApp", sub: "node", Icon: MessageCircle };
  const options = data.options || [];
  const hasOptions = ["buttons", "list"].includes(type);
  const isTemplate = type === "template";
  const isNativeFlow = type === "flow";
  const headerType = String(data.headerType || "NONE").toUpperCase();

  const templateButtons = (() => {
    const buttons = data.templateButtons || data.buttons || [];
    if (Array.isArray(buttons)) return buttons;
    try {
      const parsed = JSON.parse(String(buttons || "[]"));
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  })();

  // Substitutes {{1}}, {{2}}... with the comma-separated preview params
  function renderTemplateText(text) {
    const params = String(data.bodyParamsText || "")
      .split(",")
      .map((value) => value.trim())
      .filter(Boolean);

    return String(text || "").replace(/\{\{\s*(\d+)\s*\}\}/g, (_, index) => {
      const param = params[Number(index) - 1];
      return param || `{{${index}}}`;
    });
  }

  return (
    <NodeShell
      id={id}
      selected={selected}
      isStart={data.isStart}
      className="fd-wa-node"
      icon={<meta.Icon size={16} />}
      title={meta.title}
      subtitle={`WhatsApp ${meta.sub}`}
      source={!hasOptions}
      footer={
        hasOptions && options.length ? (
          <OutputPorts
            ports={options.map((option, index) => ({
              id: `opt_${index}`,
              label: option.label || `Option ${index + 1}`,
            }))}
          />
        ) : null
      }
    >
      {isTemplate && (
        <div className="tpl-preview">
          <div className="tpl-meta">
            <span>{data.templateName || "Select template"}</span>
            <small>{data.languageCode || "en_US"}</small>
          </div>

          {headerType === "TEXT" && data.headerText ? (
            <div className="tpl-header">{renderTemplateText(data.headerText)}</div>
          ) : headerType === "IMAGE" && data.defaultHeaderMediaUrl ? (
            <img className="tpl-media" src={data.defaultHeaderMediaUrl} alt="Template media" />
          ) : MEDIA_HEADER_TYPES.includes(headerType) ? (
            <div className="tpl-media-placeholder">{headerType} header</div>
          ) : null}

          <div className="tpl-body">{renderTemplateText(data.bodyText || data.text || "Template body preview")}</div>

          {data.footerText && <div className="tpl-footer">{data.footerText}</div>}

          {templateButtons.length > 0 && (
            <div className="tpl-buttons">
              {templateButtons.map((button, index) => (
                <div key={index} className="tpl-button">
                  {button.text || button.title || button.label || `Button ${index + 1}`}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {data.mediaType && (
        <div className="fd-kv">
          <span>Media</span>
          <b>{data.mediaType}</b>
        </div>
      )}

      {isNativeFlow && (
        <div className="wa-flow-preview">
          <b>{data.flowCta || "Open"}</b>
          <small>{data.flowId ? `Flow ID: ${data.flowId}` : data.flowName || "Configure Flow ID or name"}</small>
          {data.screen && <small>Screen: {data.screen}</small>}
        </div>
      )}

      {!isTemplate &&
        (data.text ? <div className="fd-text">{data.text}</div> : <div className="fd-empty">Configure this WhatsApp node</div>)}

      {hasOptions && !options.length && <div className="fd-empty wa-hint">Add options in the Inspector</div>}
    </NodeShell>
  );
}