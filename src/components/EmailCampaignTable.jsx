import { FileText, Trash2 } from "lucide-react";

const actionButton =
  "flex h-7 shrink-0 items-center justify-center rounded-[6.75px] " +
  "border bg-white px-[8.75px] transition";

function StatusBadge({ status }) {
  const normalized = (status || "Draft").toLowerCase();

  const styles =
    normalized === "completed" || normalized === "sent"
      ? "border-emerald-200 bg-emerald-50 text-emerald-600"
      : normalized === "draft"
        ? "border-slate-200 bg-slate-100 text-slate-500"
        : "border-blue-200 bg-blue-50 text-[#0A6BFB]";

  return (
    <span
      className={`inline-flex min-h-[20px] items-center justify-center rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.15px] ${styles}`}
    >
      {status || "Draft"}
    </span>
  );
}

export default function EmailCampaignTable({
  campaigns = [],
  onReport,
  onDelete,
  loading = false,
}) {
  return (
    <>
      <div className="mb-4">
        <h2 className="text-[15px] font-medium leading-6 tracking-[-0.3px] text-[#0A0A0A] md:text-[17px]">
          Email Campaigns
        </h2>

        <p className="mt-0.5 text-[11px] leading-4 text-[#526783] md:text-xs">
          Campaigns send in the background on a throttle.
          Suppressed addresses are skipped automatically.
        </p>
      </div>

      {loading ? (
        <div className="py-12 text-center text-xs text-slate-400">Loading campaigns...</div>
      ) : campaigns.length === 0 ? (
        <div className="flex min-h-[150px] items-center justify-center rounded-lg border border-dashed border-slate-200 text-center text-xs text-slate-400">
          No email campaigns found
        </div>
      ) : (
        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[700px] border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200">
                {[
                  "Campaign",
                  "Subject",
                  "Status",
                  "Progress",
                  "Created",
                ].map((heading) => (
                  <th
                    key={heading}
                    className="whitespace-nowrap px-3 py-3 text-[10px] font-semibold uppercase tracking-[0.3px] text-[#526783]"
                  >
                    {heading}
                  </th>
                ))}

                <th className="px-3 py-3 text-right text-[10px] font-semibold uppercase tracking-[0.3px] text-[#526783]">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody>
              {campaigns.map((campaign) => (
                <tr
                  key={campaign.id}
                  className="border-b border-slate-100 last:border-b-0 hover:bg-slate-50/60"
                >
                  <td className="max-w-[180px] px-3 py-3.5">
                    <span className="block truncate text-xs font-semibold text-slate-900">
                      {campaign.name}
                    </span>
                  </td>

                  <td className="max-w-[260px] px-3 py-3.5">
                    <span className="block truncate text-xs text-slate-800">
                      {campaign.subject || "—"}
                    </span>
                  </td>

                  <td className="px-3 py-3.5">
                    <StatusBadge status={campaign.status} />
                  </td>

                  <td className="whitespace-nowrap px-3 py-3.5 text-xs text-slate-800">
                    {campaign.progress || "0 / 0"}
                  </td>

                  <td className="whitespace-nowrap px-3 py-3.5 text-xs text-slate-800">
                    {campaign.created || "—"}
                  </td>

                  <td className="px-3 py-3.5">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => onReport?.(campaign)}
                        aria-label={`View report for ${campaign.name}`}
                        title="View Report"
                        className={`${actionButton} border-blue-200 text-[#0A6BFB] hover:bg-blue-50`}
                      >
                        <FileText size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete?.(campaign)}
                        aria-label={`Delete ${campaign.name}`}
                        title="Delete"
                        className={`${actionButton} border-rose-200 text-rose-500 hover:bg-rose-50`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}