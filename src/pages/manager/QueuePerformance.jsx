import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";

import Sidebar from "../../components/Sidebar";
import Header from "../../components/Header";
import MobileNavDrawer from "../../components/MobileNavDrawer";
import QueueFilters from "../../components/QueueFilters";
import QueueStatsGrid from "../../components/QueueStatsGrid";
import QueueBreakdownTable from "../../components/QueueBreakdownTable";

import { getQueues, getQueueStats } from "../../services/api";
import { mapQueues } from "../../utils/queues";
import { mapQueueStats } from "../../utils/queueStats";

// Figma text style for the header title (Archivo)
const TITLE_CLASS = "truncate font-['Archivo'] text-[16px] font-semibold leading-6 tracking-normal text-black md:text-[18px]";

const headerData = {
  title: "Queue Performance",
  subtitle: "Track queue wait time, handling time, first response, closures, drops, and SLA breaches.",
  user: { initials: "JD", name: "John Doe", email: "john.doe@foentricks.com" },
};

const ALL_QUEUES = { value: "", label: "All Queues" };

// Default filters: no dates (the report covers all time), all queues.
// The user picks the dates and presses Apply.
const defaultFilters = () => ({ to: "", from: "", queue: "" });

export default function QueuePerformance() {
  const [showNavDrawer, setShowNavDrawer] = useState(false);

  const [filters, setFilters] = useState(defaultFilters); // what the user is choosing right now
  const [queueOptions, setQueueOptions] = useState([]);
  const [stats, setStats] = useState({});
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const controllerRef = useRef(null);

  // Fetches the report for the given filters; never throws (errors go to the banner).
  // A newer request cancels the older one, so a slow response cannot overwrite a fresh one.
  const load = useCallback(async (f) => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;

    setLoading(true);
    try {
      const res = await getQueueStats({ from: f.from, to: f.to, queueId: f.queue, signal: controller.signal });
      if (controller.signal.aborted) return;
      const mapped = mapQueueStats(res);
      setStats(mapped.stats);
      setRows(mapped.rows);
      setError("");
    } catch (e) {
      if (controller.signal.aborted) return;
      setError(e.message || "Something went wrong.");
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }, []);

  // Load the report with the default filters when the page opens
  useEffect(() => {
    load(defaultFilters());
    return () => controllerRef.current?.abort();
  }, [load]);

  // Fill the Queues dropdown (if this fails, the dropdown just keeps "All Queues")
  useEffect(() => {
    const controller = new AbortController();
    getQueues({ signal: controller.signal })
      .then((data) =>
        setQueueOptions(mapQueues(data).map((q) => ({ value: String(q.id), label: q.name })))
      )
      .catch(() => {});
    return () => controller.abort();
  }, []);

  const dropdownQueues = useMemo(() => [ALL_QUEUES, ...queueOptions], [queueOptions]);

  const handleApply = () => {
    if (filters.from && filters.to && filters.from > filters.to) {
      toast.error("The From date cannot be after the To date.");
      return;
    }
    load(filters);
  };

  const handleReset = () => {
    const fresh = defaultFilters();
    setFilters(fresh);
    load(fresh);
  };

  return (
    <div className="h-[100dvh] w-full overflow-hidden bg-[#0A6BFB] font-sans">
      {/* mobile: no outer padding/gap; desktop (md+): p-3 gap-3 */}
      <div className="flex h-full w-full md:gap-3 md:p-3">
        {/* Sidebar is shown on desktop only; hidden on mobile */}
        <div className="hidden h-full md:block">
          <Sidebar />
        </div>

        <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden bg-[#EEF2F8] md:rounded-2xl">
          <Header
            {...headerData}
            showAddContact={false}
            showProfileOnMobile
            onOpenMobileNav={() => setShowNavDrawer(true)}
            titleClassName={TITLE_CLASS}
          />

          <main className="min-h-0 flex-1 space-y-3 overflow-y-auto p-3 md:p-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <QueueFilters
              value={filters}
              onChange={setFilters}
              onApply={handleApply}
              onReset={handleReset}
              queues={dropdownQueues}
              applying={loading}
            />

            {error && (
              <div
                role="alert"
                className="flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[13px] font-normal leading-[1.5] text-red-600"
              >
                <span>{error}</span>
                <button type="button" onClick={() => load(filters)} className="font-semibold hover:underline">
                  Retry
                </button>
              </div>
            )}

            <QueueStatsGrid stats={stats} loading={loading} />
            <QueueBreakdownTable rows={rows} loading={loading} />
          </main>
        </div>
      </div>

      <MobileNavDrawer open={showNavDrawer} onClose={() => setShowNavDrawer(false)} />
    </div>
  );
}