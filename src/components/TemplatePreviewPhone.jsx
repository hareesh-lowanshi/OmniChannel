import TemplatePhone from "./TemplatePhone";

const statusStyle = {
  approved: "border-green-500 text-green-600",
  pending: "border-amber-400 text-amber-600",
  rejected: "border-red-400 text-red-500",
};
const qualityStyle = {
  pending: "bg-amber-100 text-amber-600",
  green: "bg-green-100 text-green-700",
  yellow: "bg-yellow-100 text-yellow-700",
  red: "bg-red-100 text-red-600",
  unknown: "bg-slate-100 text-slate-500",
};

/**
 * Preview card on the right: the phone mockup plus the template's meta details below it.
 *
 *  template : one row from mapWaTemplates()
 */
export default function TemplatePreviewPhone({ template }) {
  if (!template) {
    return (
      <aside className="flex w-full shrink-0 items-center justify-center rounded-xl border border-slate-200/70 bg-white p-6 text-center text-xs text-slate-400 lg:w-[300px]">
        Select a template to preview
      </aside>
    );
  }

  const info = [
    ["Quality", template.quality],
    ["Rejected Reason", template.rejectedReason || "None"],
    ["Parameter Format", template.parameterFormat],
    ["Meta Template ID", template.metaTemplateId],
  ];

  return (
    <aside className="w-full shrink-0 rounded-xl border border-slate-200/70 bg-white p-4 lg:w-[300px]">
      {/* showCallButton={false}: the blue call button is hidden in the input bar */}
      <TemplatePhone template={template} showCallButton={false} />

      <div className="mt-4 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="truncate text-[15px] font-semibold text-slate-900">{template.name}</h3>
          <p className="mt-0.5 text-[11px] text-slate-500">
            {template.language}
            <span className="mx-1.5">|</span>
            <span className="font-medium uppercase">{template.status}</span>
            <span className="mx-1.5">|</span>
            {template.type}
          </p>
        </div>
        <span
          className={`shrink-0 rounded-full border bg-white px-2 py-0.5 text-[10px] font-medium capitalize ${
            statusStyle[template.status] ?? statusStyle.pending
          }`}
        >
          {template.status}
        </span>
      </div>

      <div className="mt-3 space-y-2.5">
        {info.map(([label, value]) => (
          <div key={label} className="flex items-center justify-between gap-3 text-[12px]">
            <span className="text-slate-500">{label}</span>
            {label === "Quality" ? (
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-medium capitalize ${
                  qualityStyle[value] ?? qualityStyle.unknown
                }`}
              >
                {value}
              </span>
            ) : (
              <span className="truncate text-right font-medium text-slate-900">{value}</span>
            )}
          </div>
        ))}
      </div>
    </aside>
  );
}