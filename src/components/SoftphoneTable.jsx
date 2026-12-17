import { Pencil, Trash2, UserCheck } from "lucide-react";

const stateStyle = {
  true: "border-green-200 bg-green-50 text-[#067647]",
  false: "border-slate-200 bg-slate-100 text-slate-500",
};

// Same text styles as the Users table
const cellText = "text-[11px] font-normal leading-[150%] text-[#1F2937]";
const badge = "whitespace-nowrap text-[12px] font-semibold leading-[100%]";

const iconBtn =
  "flex h-8 w-8 items-center justify-center rounded-lg border bg-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40";

/**
 * Presentational table: the page owns the data and the side panel.
 *  rows       : softphone accounts
 *  activeId   : account open in the side panel (row highlight)
 *  onEdit(account), onToggle(account) : Edit / Disable (or Enable)
 */
export default function SoftphoneTable({ rows, activeId, onEdit, onToggle }) {
  return (
    <section className="w-full min-w-0 flex-1 rounded-xl border border-slate-200 bg-white shadow-[0_1px_6px_rgba(15,23,42,0.04)]">
      <div className="border-b border-slate-100 px-4 py-3 md:px-5 md:py-4">
        <h2 className="text-[14px] font-semibold leading-[150%] text-[#1F2937]">Softphone Accounts</h2>
        <p className="text-[11px] font-normal leading-[150%] text-[#4B5563]">
          Credentials each agent&apos;s browser uses to register to your SIP server. Nothing is created on the PBX — the
          extension must already exist there.
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[820px] border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-200 text-[12px] font-semibold text-slate-900">
              <th className="px-4 py-4">Agent</th>
              <th className="px-4 py-4">Extension</th>
              <th className="px-4 py-4">SIP Domain</th>
              <th className="px-4 py-4">WebSocket</th>
              <th className="px-4 py-4">Auto</th>
              <th className="px-4 py-4">State</th>
              <th className="px-4 py-4 text-right">Actions</th>
            </tr>
          </thead>

          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={7} className="py-14 text-center text-xs text-slate-400">
                  No softphone accounts yet.
                </td>
              </tr>
            )}

            {rows.map((r) => (
              <tr
                key={r.id}
                aria-selected={r.id === activeId}
                className={`h-[58px] border-b border-slate-100 last:border-b-0 ${r.id === activeId ? "bg-[#EEF4FD]" : ""}`}
              >
                <td className="px-4 text-[11px] font-semibold leading-[150%] text-[#1F2937]">{r.agent}</td>
                <td className={`px-4 font-semibold ${cellText}`}>{r.extension}</td>
                <td className={`px-4 ${cellText}`}>{r.sipDomain}</td>
                <td className={`whitespace-nowrap px-4 ${cellText}`}>{r.websocket}</td>
                <td className={`px-4 ${cellText}`}>{r.autoRegister ? "Yes" : "No"}</td>
                <td className="px-4">
                  <span className={`${badge} rounded-full border px-2.5 py-1 ${stateStyle[r.enabled]}`}>
                    {r.enabled ? "Enabled" : "Disabled"}
                  </span>
                </td>
                <td className="px-4">
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => onEdit(r)}
                      title="Edit"
                      aria-label={`Edit ${r.extension}`}
                      className={`${iconBtn} border-blue-300 text-blue-600 hover:bg-blue-50`}
                    >
                      <Pencil size={15} />
                    </button>
                    {r.enabled ? (
                      <button
                        type="button"
                        onClick={() => onToggle(r)}
                        title="Disable"
                        aria-label={`Disable ${r.extension}`}
                        className={`${iconBtn} border-rose-300 text-rose-600 hover:bg-rose-50`}
                      >
                        <Trash2 size={15} />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onToggle(r)}
                        title="Enable"
                        aria-label={`Enable ${r.extension}`}
                        className={`${iconBtn} border-green-300 text-green-600 hover:bg-green-50`}
                      >
                        <UserCheck size={15} />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}