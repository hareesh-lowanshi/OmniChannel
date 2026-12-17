import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";

import Sidebar from "../../components/Sidebar";
import Header from "../../components/Header";
import MobileNavDrawer from "../../components/MobileNavDrawer";
import CallReportStats from "../../components/CallReportStats";
import CallReportTable from "../../components/CallReportTable";

import { getAllCallReport } from "../../services/api";
import { EMPTY_FILTERS, buildStats, exportCallsCsv, matchesFilters, toReportCall } from "../../utils/callReport";

const headerData = {
  title: "Call Report",
  subtitle:
    "Every softphone call in this account. Read-only — dispositions are written by the agent who took the call. Every column filters, and the totals follow the filters.",
};

export default function CallReport() {
  const [showNavDrawer, setShowNavDrawer] = useState(false);

  const [calls, setCalls] = useState([]);
  const [status, setStatus] = useState("loading"); // "loading" | "ready" | "failed"
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [selectedIds, setSelectedIds] = useState(() => new Set());

  /* ---------------- load: GET /manager/calls ---------------- */

  const load = useCallback(async (signal) => {
    setStatus("loading");
    setError("");
    try {
      const list = await getAllCallReport({ signal });
      if (signal?.aborted) return;
      setCalls((Array.isArray(list) ? list : []).map(toReportCall));
      setSelectedIds(new Set());
      setStatus("ready");
    } catch (err) {
      if (signal?.aborted) return;
      setError(err?.message || "Could not load the call report. Please try again.");
      setStatus("failed");
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal);
    return () => controller.abort();
  }, [load]);

  /* ---------------- filters, stats, paging ---------------- */

  // Filters run on ALL rows, so the stats cards and the page count follow them
  const filtered = useMemo(() => calls.filter((c) => matchesFilters(c, filters, search)), [calls, filters, search]);
  const stats = useMemo(() => buildStats(filtered), [filtered]);

  const hasFilters =
    search.trim() !== "" || Object.keys(EMPTY_FILTERS).some((k) => String(filters[k]).trim() !== EMPTY_FILTERS[k]);

  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, pages);
  const rows = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  /* ---------------- handlers ---------------- */

  const handleFilter = (name, value) => {
    setFilters((f) => ({ ...f, [name]: value }));
    setPage(1);
  };
  const handleSearch = (value) => {
    setSearch(value);
    setPage(1);
  };
  const handleClearFilters = () => {
    setFilters(EMPTY_FILTERS);
    setSearch("");
    setPage(1);
  };

  const handleToggleSelect = (id) =>
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  const handleToggleAll = () =>
    setSelectedIds((prev) => {
      const next = new Set(prev);
      const allOn = rows.length > 0 && rows.every((r) => next.has(r.id));
      rows.forEach((r) => (allOn ? next.delete(r.id) : next.add(r.id)));
      return next;
    });

  // Export: the checked rows if any, otherwise every row that matches the filters
  const handleExport = () => {
    const list = selectedIds.size ? calls.filter((c) => selectedIds.has(c.id)) : filtered;
    if (!list.length) {
      toast.error("No calls to export.");
      return;
    }
    exportCallsCsv(list, `call-report-${new Date().toISOString().slice(0, 10)}.csv`);
    toast.success(`Exported ${list.length} call${list.length === 1 ? "" : "s"}.`);
  };

  return (
    <div className="h-[100dvh] w-full overflow-hidden bg-[#0A6BFB]">
      <div className="flex h-full w-full md:gap-3 md:p-3">
        <div className="hidden h-full md:block">
          <Sidebar onOpenMenu={() => setShowNavDrawer(true)} />
        </div>

        <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden bg-[#EEF2F8] md:rounded-2xl">
          <Header
            {...headerData}
            showAddContact={false}
            showSoftphoneStatus={false}
            onOpenMobileNav={() => setShowNavDrawer(true)}
          />

          <main className="min-h-0 flex-1 overflow-y-auto p-0 md:p-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {status === "failed" && (
              <div
                role="alert"
                className="m-3 flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-600 md:mx-0 md:mb-4 md:mt-0"
              >
                <span>{error}</span>
                <button type="button" onClick={() => load()} className="font-semibold hover:underline">
                  Retry
                </button>
              </div>
            )}

            {status === "loading" && <p className="py-10 text-center text-xs text-slate-400">Loading...</p>}

            {status === "ready" && (
              <>
                <CallReportStats stats={stats} />

                <div className="px-3 pb-3 md:mt-3 md:px-0 md:pb-0">
                  <CallReportTable
                    rows={rows}
                    total={filtered.length}
                    page={safePage}
                    pageSize={pageSize}
                    onPageChange={(p) => setPage(Math.min(Math.max(1, p), pages))}
                    onPageSizeChange={(n) => {
                      setPageSize(n);
                      setPage(1);
                    }}
                    search={search}
                    onSearch={handleSearch}
                    filters={filters}
                    onFilter={handleFilter}
                    hasFilters={hasFilters}
                    onClearFilters={handleClearFilters}
                    selectedIds={selectedIds}
                    onToggleSelect={handleToggleSelect}
                    onToggleAll={handleToggleAll}
                    onExport={handleExport}
                  />
                </div>
              </>
            )}
          </main>
        </div>
      </div>

      <MobileNavDrawer open={showNavDrawer} onClose={() => setShowNavDrawer(false)} />
    </div>
  );
}