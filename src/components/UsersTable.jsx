import { KeyRound, Pencil, Trash2, UserCheck } from "lucide-react";
import TablePager from "./TablePager";
import { channelShort, formatCreated, roleLabel } from "../utils/users";

const roleStyle = {
  agent: "bg-indigo-50 text-indigo-700",
  manager: "bg-green-50 text-[#067647]",
};

const statusStyle = {
  true: "border-green-200 bg-green-50 text-[#067647]",
  false: "border-slate-200 bg-slate-100 text-slate-500",
};

// Same text styles as the My Calls table
const cellText = "text-[11px] font-normal leading-[150%] text-[#1F2937]";
const badge = "whitespace-nowrap text-[12px] font-semibold leading-[100%]";

const iconBtn =
  "flex h-8 w-8 items-center justify-center rounded-lg border bg-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40";

/**
 * Presentational table: the page owns the data, the side panel and the confirmation dialog.
 *  rows              : users of the CURRENT page
 *  total, page, pageSize, onPageChange(page), onPageSizeChange(size) : pagination (total = users after the filters)
 *  activeId          : user that is open in the side panel (row highlight)
 *  onEdit(user), onResetPassword(user), onDeactivate(user), onActivate(user)
 */
export default function UsersTable({
  rows,
  total,
  page,
  pageSize,
  onPageChange,
  onPageSizeChange,
  activeId,
  onEdit,
  onResetPassword,
  onDeactivate,
  onActivate,
}) {
  return (
    <section className="w-full min-w-0 flex-1 rounded-xl border border-slate-200 bg-white shadow-[0_1px_6px_rgba(15,23,42,0.04)]">
      {/* Filter (Rows per page: 5 / 10 / 15 / 20), "1 - 10 of 24" and previous / next */}
      <div className="flex justify-end border-b border-slate-100 p-3 md:px-5 md:py-4">
        <TablePager
          page={page}
          pageSize={pageSize}
          total={total}
          pageSizes={[5, 10, 15, 20]}
          onPageChange={onPageChange}
          onPageSizeChange={onPageSizeChange}
        />
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[820px] border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-200 text-[12px] font-semibold text-slate-900">
              <th className="px-4 py-4">Username</th>
              <th className="px-4 py-4">Role</th>
              <th className="px-4 py-4">Channel</th>
              <th className="px-4 py-4">Status</th>
              <th className="px-4 py-4">Created</th>
              <th className="px-4 py-4 text-right">Actions</th>
            </tr>
          </thead>

          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={6} className="py-14 text-center text-xs text-slate-400">
                  No users match these filters.
                </td>
              </tr>
            )}

            {rows.map((r) => (
              <tr
                key={r.id}
                aria-selected={r.id === activeId}
                className={`h-[58px] border-b border-slate-100 last:border-b-0 ${r.id === activeId ? "bg-[#EEF4FD]" : ""}`}
              >
                <td className="px-4">
                  <p className="text-[11px] font-semibold leading-[150%] text-[#1F2937]">{r.username}</p>
                  {r.email && <p className="text-[10px] font-normal leading-[150%] text-[#4B5563]">{r.email}</p>}
                </td>
                <td className="px-4">
                  <span className={`${badge} rounded-full px-2.5 py-1 ${roleStyle[r.role] ?? "bg-slate-100 text-slate-600"}`}>
                    {roleLabel(r.role)}
                  </span>
                </td>
                <td className={`px-4 ${cellText}`}>{channelShort(r.channel)}</td>
                <td className="px-4">
                  <span className={`${badge} rounded-full border px-2.5 py-1 ${statusStyle[r.active]}`}>
                    {r.active ? "Active" : "Inactive"}
                  </span>
                </td>
                <td className={`whitespace-nowrap px-4 ${cellText}`}>{formatCreated(r.createdAt)}</td>
                <td className="px-4">
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => onEdit(r)}
                      title="Edit"
                      aria-label={`Edit ${r.username}`}
                      className={`${iconBtn} border-blue-300 text-blue-600 hover:bg-blue-50`}
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onResetPassword(r)}
                      title="Reset password"
                      aria-label={`Reset password of ${r.username}`}
                      className={`${iconBtn} border-amber-300 text-amber-600 hover:bg-amber-50`}
                    >
                      <KeyRound size={15} />
                    </button>
                    {r.active ? (
                      <button
                        type="button"
                        onClick={() => onDeactivate(r)}
                        title="Deactivate"
                        aria-label={`Deactivate ${r.username}`}
                        className={`${iconBtn} border-rose-300 text-rose-600 hover:bg-rose-50`}
                      >
                        <Trash2 size={15} />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onActivate(r)}
                        title="Activate"
                        aria-label={`Activate ${r.username}`}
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