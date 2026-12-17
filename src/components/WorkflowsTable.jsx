import { Bot, Inbox, Play } from "lucide-react";
import { formatLastChange, nodesLabel, statusLabel } from "../utils/workflows";

const channelStyle = {
  WhatsApp: "border-green-200 bg-green-50 text-green-700",
  "Website Widget": "border-blue-200 bg-blue-50 text-blue-700",
};

const statusStyle = {
  published: "bg-green-100 text-green-700",
  draft: "bg-amber-100 text-amber-700",
};

const dotStyle = {
  published: "bg-green-500",
  draft: "bg-amber-500",
};

const COLUMNS = ["Flow", "Description", "Channel", "Start Keyword", "Status", "Nodes", "Modified", "Actions"];

const th = "px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]";
const cellText = "text-[12px] font-normal leading-[150%] text-[#1F2937]";

const pageBtn =
  "h-7 min-w-7 rounded-md border border-slate-200 bg-white px-2.5 text-[12px] font-medium text-slate-700 hover:bg-slate-50 " +
  "disabled:cursor-not-allowed disabled:text-slate-300 disabled:hover:bg-white";

// up to 5 page numbers around the current page
const pageWindow = (page, pageCount) => {
  const size = Math.min(5, pageCount);
  const start = Math.min(Math.max(1, page - 2), pageCount - size + 1);
  return Array.from({ length: size }, (_, i) => start + i);
};

// grey rows shown while the workflows are loading
function SkeletonRow() {
  const bar = "h-3 animate-pulse rounded bg-slate-200";
  const btn = "h-7 w-16 animate-pulse rounded-md bg-slate-200";

  return (
    <tr className="h-[60px] border-b border-slate-100">
      <td className="px-4">
        <div className="flex items-center gap-3">
          <span className="h-8 w-8 shrink-0 animate-pulse rounded-lg bg-slate-200" />
          <div className={`${bar} w-28`} />
        </div>
      </td>
      <td className="px-4"><div className={`${bar} w-40`} /></td>
      <td className="px-4"><div className={`${bar} w-20`} /></td>
      <td className="px-4"><div className={`${bar} w-16`} /></td>
      <td className="px-4"><div className={`${bar} w-16`} /></td>
      <td className="px-4"><div className={`${bar} w-12`} /></td>
      <td className="px-4"><div className={`${bar} w-24`} /></td>
      <td className="px-4">
        <div className="flex justify-end gap-2">
          <div className={btn} />
          <div className={btn} />
        </div>
      </td>
    </tr>
  );
}

/**
 * Workflows table + footer ("Showing 3 of 3 workflows", Previous / 1 / Next).
 * Columns: Flow, Description, Channel, Start Keyword, Status, Nodes, Modified, Actions (Open / Delete).
 * Presentational: the page owns the data, the filters and the dialogs.
 *  rows                       : workflows of the CURRENT page
 *  total                      : workflows after the filters
 *  loading / error / onRetry  : table states (skeleton rows / error message with Retry)
 *  page, pageCount, onPageChange(page)
 *  onOpen(workflow), onDelete(workflow)
 */
export default function WorkflowsTable({
  rows,
  total,
  loading = false,
  error = "",
  onRetry,
  page,
  pageCount,
  onPageChange,
  onOpen,
  onDelete,
}) {
  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[960px] border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/70">
              {COLUMNS.map((name) => (
                <th key={name} className={`${th} ${name === "Actions" ? "text-right" : ""}`}>
                  {name}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {loading && Array.from({ length: 5 }, (_, i) => <SkeletonRow key={i} />)}

            {!loading && error && (
              <tr>
                <td colSpan={COLUMNS.length} className="px-4 py-14 text-center">
                  <p className="text-xs font-medium text-red-500">{error}</p>
                  <button
                    type="button"
                    onClick={onRetry}
                    className="mt-3 h-8 rounded-lg border border-slate-200 bg-white px-3 text-[12px] font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Retry
                  </button>
                </td>
              </tr>
            )}

            {!loading && !error && rows.length === 0 && (
              <tr>
                <td colSpan={COLUMNS.length} className="px-4 py-14 text-center">
                  <Inbox size={26} className="mx-auto text-slate-300" />
                  <p className="mt-2 text-xs font-medium text-slate-600">No workflows found</p>
                  <p className="mt-0.5 text-[12px] text-slate-400">Try a different search or filter.</p>
                </td>
              </tr>
            )}

            {!loading &&
              !error &&
              rows.map((r) => (
                <tr key={r.id} className="h-[60px] border-b border-slate-100 transition-colors hover:bg-slate-50/60">
                  <td className="px-4">
                    <div className="flex items-center gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                        <Bot size={16} />
                      </span>
                      <p className="max-w-[200px] truncate text-[12px] font-semibold leading-[150%] text-[#1F2937]" title={r.name}>
                        {r.name}
                      </p>
                    </div>
                  </td>

                  <td className="px-4">
                    <p className={`max-w-[220px] truncate ${cellText}`} title={r.description}>
                      {r.description || "—"}
                    </p>
                  </td>

                  <td className="px-4">
                    <span
                      className={`whitespace-nowrap rounded border px-2 py-0.5 text-[10px] font-medium ${
                        channelStyle[r.channel] ?? "border-slate-200 bg-slate-50 text-slate-600"
                      }`}
                    >
                      {r.channel || "—"}
                    </span>
                  </td>

                  <td className="px-4">
                    {r.keywords.length === 0 ? (
                      <span className="text-[12px] text-slate-400">Default</span>
                    ) : (
                      <div className="flex max-w-[180px] flex-wrap gap-1">
                        {r.keywords.map((k) => (
                          <span key={k} className="rounded border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-[10px] font-medium text-amber-800">
                            {k}
                          </span>
                        ))}
                      </div>
                    )}
                  </td>

                  <td className="px-4">
                    <span
                      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                        statusStyle[r.status] ?? "bg-slate-100 text-slate-600"
                      }`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${dotStyle[r.status] ?? "bg-slate-400"}`} />
                      {statusLabel(r.status)}
                    </span>
                  </td>

                  <td className={`whitespace-nowrap px-4 ${cellText}`}>{nodesLabel(r.nodes)}</td>
                  <td className={`whitespace-nowrap px-4 ${cellText}`}>{formatLastChange(r.modifiedAt, r.createdAt)}</td>

                  <td className="px-4">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => onOpen(r)}
                        aria-label={`Open ${r.name}`}
                        className="inline-flex h-7 items-center gap-1.5 rounded-md bg-[#0a6bfb] px-3 text-[12px] font-medium text-white transition-colors hover:bg-[#0a6bfb]/90"
                      >
                        <Play size={10} fill="currentColor" /> Open
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(r)}
                        aria-label={`Delete ${r.name}`}
                        className="inline-flex h-7 items-center rounded-md bg-rose-50 px-3 text-[12px] font-medium text-rose-700 transition-colors hover:bg-rose-100"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {/* footer */}
      {!loading && !error && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/60 px-4 py-3">
          <p className="text-[12px] text-slate-500">
            Showing {rows.length} of {total} {total === 1 ? "workflow" : "workflows"}
          </p>

          <div className="flex items-center gap-1.5">
            <button type="button" onClick={() => onPageChange(page - 1)} disabled={page <= 1} className={pageBtn}>
              Previous
            </button>
            {pageWindow(page, pageCount).map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => onPageChange(n)}
                aria-current={n === page ? "page" : undefined}
                className={`${pageBtn} ${n === page ? "!border-[#0a6bfb] !bg-[#0a6bfb] !text-white" : ""}`}
              >
                {n}
              </button>
            ))}
            <button type="button" onClick={() => onPageChange(page + 1)} disabled={page >= pageCount} className={pageBtn}>
              Next
            </button>
          </div>
        </div>
      )}
    </>
  );
}