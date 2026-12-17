/* ------------------------------ Cell helpers (used by the column configs below) ------------------------------ */

const pill = "inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-semibold";

// The "Rates" cell: D (delivered), R (read) and, when given, F (failed) percentages as small pills
function RatePills({ delivered = 0, read = 0, failed }) {
  return (
    <span className="inline-flex flex-wrap items-center gap-1.5">
      <span className={`${pill} bg-sky-50 text-sky-700`}>D {delivered}%</span>
      <span className={`${pill} bg-sky-50 text-sky-700`}>R {read}%</span>
      {failed != null && <span className={`${pill} bg-red-50 text-red-600`}>F {failed}%</span>}
    </span>
  );
}

// Colours of the recipient status badge
const STATUS_STYLE = {
  PENDING: "bg-slate-100 text-slate-600",
  SENT: "bg-sky-50 text-sky-700",
  DELIVERED: "bg-green-50 text-green-700",
  READ: "bg-blue-50 text-blue-700",
  FAILED: "bg-red-50 text-red-600",
};

function StatusBadge({ status }) {
  if (!status) return "—";
  return (
    <span
      className={`${pill} uppercase ${STATUS_STYLE[String(status).toUpperCase()] ?? STATUS_STYLE.PENDING}`}
    >
      {status}
    </span>
  );
}

const count = (key, label) => ({ key, label, align: "center" });

/* ------------------------------ Column configs of the four tables ------------------------------ */
// A column is { key, label, align?: "left" | "center", className?, render?(row) };
// a column without `render` shows row[key].

export const campaignColumns = [
  { key: "campaign", label: "Campaign", className: "font-medium text-slate-900" },
  { key: "template", label: "Template" },
  { key: "status", label: "Status" },
  { key: "created", label: "Created" },
  count("total", "Total"),
  count("sent", "Sent"),
  count("delivered", "Delivered"),
  count("read", "Read"),
  count("failed", "Failed"),
  {
    key: "rates",
    label: "Rates",
    render: (r) => <RatePills delivered={r.deliveredRate} read={r.readRate} failed={r.failedRate} />,
  },
];

export const templateColumns = [
  { key: "template", label: "Template", className: "font-medium text-slate-900" },
  count("campaigns", "Campaigns"),
  count("total", "Total"),
  count("sent", "Sent"),
  count("delivered", "Delivered"),
  count("read", "Read"),
  count("failed", "Failed"),
  {
    key: "rates",
    label: "Rates",
    render: (r) => <RatePills delivered={r.deliveredRate} read={r.readRate} />,
  },
];

export const dateColumns = [
  { key: "date", label: "Date", className: "font-medium text-slate-900" },
  count("campaigns", "Campaigns"),
  count("total", "Total"),
  count("sent", "Sent"),
  count("delivered", "Delivered"),
  count("read", "Read"),
  count("failed", "Failed"),
  {
    key: "rates",
    label: "Rates",
    render: (r) => <RatePills delivered={r.deliveredRate} read={r.readRate} />,
  },
];

export const recipientColumns = [
  { key: "campaign", label: "Campaign", className: "font-medium text-slate-900" },
  { key: "phone", label: "Phone" },
  { key: "name", label: "Name" },
  { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status} /> },
  count("sent", "Sent"),
  count("delivered", "Delivered"),
  count("read", "Read"),
  count("error", "Error"),
];

/* ------------------------------ Table ------------------------------ */

const alignClass = (align) => (align === "center" ? "text-center" : "text-left");

/**
 * Generic report table inside its own card (used for all four tables of the page).
 *
 *  title     : heading of the card
 *  columns   : one of the column configs above
 *  rows      : [{ id, ...fields }]
 *  loading   : boolean
 *  emptyText : text shown when there are no rows
 *  minWidth  : minimum table width in px; narrower screens scroll sideways inside the card
 */
export default function ReportTable({
  title,
  columns,
  rows = [],
  loading = false,
  emptyText = "No records found",
  minWidth = 900,
}) {
  return (
    <section className="min-w-0 rounded-xl border border-slate-200/70 bg-white p-3">
      <h2 className="px-1 pb-2 text-[13px] font-semibold text-slate-900">{title}</h2>

      <div className="overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <table className="w-full border-collapse" style={{ minWidth }}>
          <thead>
            <tr className="bg-slate-50 text-[10px] text-slate-500">
              {columns.map((c) => (
                <th
                  key={c.key}
                  scope="col"
                  className={`px-3 py-2.5 font-medium first:rounded-l-lg last:rounded-r-lg ${alignClass(c.align)}`}
                >
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {loading && (
              <tr>
                <td colSpan={columns.length} className="px-3 py-8 text-center text-xs text-slate-400">
                  Loading...
                </td>
              </tr>
            )}
            {!loading && rows.length === 0 && (
              <tr>
                <td colSpan={columns.length} className="px-3 py-8 text-center text-xs text-slate-400">
                  {emptyText}
                </td>
              </tr>
            )}

            {!loading &&
              rows.map((row) => (
                <tr key={row.id} className="border-b border-slate-50 last:border-b-0">
                  {columns.map((c) => (
                    <td
                      key={c.key}
                      className={`px-3 py-3 text-[11px] text-slate-800 ${alignClass(c.align)} ${c.className ?? ""}`}
                    >
                      {c.render ? c.render(row) : row[c.key] ?? "—"}
                    </td>
                  ))}
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}