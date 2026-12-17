import { Pencil, Trash2 } from "lucide-react";

const HEADERS = ["Name", "Type", "Category", "Subject", "Params", "Status", "Actions"];

const TYPE_STYLE = {
  HTML: "border-blue-100 bg-blue-50 text-blue-600",
};
const TYPE_DEFAULT = "border-slate-200 bg-slate-50 text-slate-600";

const STATUS_STYLE = {
  active: "border-green-200 bg-green-50 text-green-700",
  inactive: "border-slate-200 bg-slate-50 text-slate-500",
};

const badge = "inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-semibold";

const iconButton =
  "flex h-7 shrink-0 items-center justify-center gap-[5.25px] rounded-[6.75px] border bg-white px-[8.75px]";

/**
 * Table component displaying the list of email templates.
 */
export default function EmailTemplatesTable({ templates = [], loading = false, onEdit, onDelete }) {
  return (
    <div className="overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <table className="w-full min-w-[760px] border-collapse">
        <thead>
          <tr className="bg-slate-50 text-[10px] uppercase tracking-wide text-slate-500">
            {HEADERS.map((h) => (
              <th
                key={h}
                scope="col"
                className={`px-3 py-2.5 font-semibold first:rounded-l-lg last:rounded-r-lg ${
                  h === "Actions" ? "text-right" : "text-left"
                }`}
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {loading && (
            <tr>
              <td colSpan={HEADERS.length} className="px-3 py-8 text-center text-xs text-slate-400">
                Loading...
              </td>
            </tr>
          )}
          {!loading && templates.length === 0 && (
            <tr>
              <td colSpan={HEADERS.length} className="px-3 py-8 text-center text-xs text-slate-400">
                No templates found
              </td>
            </tr>
          )}

          {!loading &&
            templates.map((t) => (
              <tr key={t.id} className="border-b border-slate-100 text-[11px] text-slate-800 last:border-b-0">
                <td className="px-3 py-3 text-[12px] font-semibold text-slate-900">{t.name}</td>
                <td className="px-3 py-3">
                  <span className={`${badge} ${TYPE_STYLE[String(t.type).toUpperCase()] ?? TYPE_DEFAULT}`}>
                    {t.type}
                  </span>
                </td>
                <td className="px-3 py-3">{t.category}</td>
                <td className="px-3 py-3">{t.subject}</td>
                <td className="px-3 py-3 text-blue-600">{t.params}</td>
                <td className="px-3 py-3">
                  <span className={`${badge} capitalize ${STATUS_STYLE[t.status] ?? STATUS_STYLE.inactive}`}>
                    {t.status}
                  </span>
                </td>
                <td className="px-3 py-3">
                  <div className="flex items-center justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => onDelete?.(t)}
                      aria-label="Delete"
                      className={`${iconButton} border-rose-200 text-rose-500 hover:bg-rose-50`}
                    >
                      <Trash2 size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onEdit?.(t)}
                      aria-label="Edit"
                      className={`${iconButton} border-blue-200 text-[#0A6BFB] hover:bg-blue-50`}
                    >
                      <Pencil size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
}