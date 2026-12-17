import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import Sidebar from "../../components/Sidebar";
import Header from "../../components/Header";
import MobileNavDrawer from "../../components/MobileNavDrawer";
import AprFilters from "../../components/AprFilters";
import AprSummary from "../../components/AprSummary";
import AprReportTable from "../../components/AprReportTable";

import { getAgentApr, getAgents } from "../../services/api";
import { exportAprCsv, mapAgentApr, mapAgentOptions } from "../../utils/agentApr";

const ROW_LIMIT = 500;
const ALL_AGENTS = { value: "", label: "All Agents" };

const HINT_TEXT = "Select a start and end date, then press Search to view the report.";

// Figma text style for the header title (Archivo)
const TITLE_CLASS = "truncate font-['Archivo'] text-[16px] font-semibold leading-6 tracking-normal text-black md:text-[18px]";

const headerData = {
  title: "Agent Apr Report",
  subtitle: "Daily agent-wise pause and ready duration report.",
  user: { initials: "JD", name: "John Doe", email: "john.doe@foentricks.com" },
};

// Helper to get today's date in YYYY-MM-DD format
const getTodayDate = () => {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// Default filters: 'from' date 01-10-2026 aur 'to' date aaj ki current date
const defaultFilters = () => ({ 
  to: getTodayDate(), 
  from: "2026-10-01", 
  agent: "", 
  search: "" 
});

// Returns an error message for the date filters, or "" when they are valid
function validateDates({ from, to }) {
  if (!from || !to) return "Start and end date are required";
  if (from > to) return "Start date cannot be after end date";
  return "";
}

export default function AgentAprReport() {
  const [showNavDrawer, setShowNavDrawer] = useState(false);

  const [filters, setFilters] = useState(defaultFilters); // what the user is choosing right now
  const [dateError, setDateError] = useState("");
  const [agentOptions, setAgentOptions] = useState([]);
  const [summary, setSummary] = useState({});
  const [rows, setRows] = useState([]);
  const [searched, setSearched] = useState(false); // true once a report has been requested
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const controllerRef = useRef(null);

  // Fetches the report for the given filters; never throws (errors go to the banner).
  const load = useCallback(async (f) => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;

    setSearched(true);
    setLoading(true);
    try {
      const res = await getAgentApr({
        startDate: f.from,
        endDate: f.to,
        userId: f.agent,
        search: f.search.trim(),
        limit: ROW_LIMIT,
        signal: controller.signal,
      });
      if (controller.signal.aborted) return;
      const mapped = mapAgentApr(res);
      setSummary(mapped.summary);
      setRows(mapped.rows);
      setError("");
    } catch (e) {
      if (controller.signal.aborted) return;
      setError(e.message || "Something went wrong.");
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }, []);

  // Page load hote hi automatically default dates par data fetch karne ke liye
  useEffect(() => {
    if (filters.from && filters.to) {
      load(filters);
    }
  }, [load]);

  // Cancel a request that is still running when the page is left
  useEffect(() => () => controllerRef.current?.abort(), []);

  // Fill the Agents dropdown
  useEffect(() => {
    const controller = new AbortController();
    getAgents({ signal: controller.signal })
      .then((data) => setAgentOptions(mapAgentOptions(data)))
      .catch(() => {});
    return () => controller.abort();
  }, []);

  const dropdownAgents = useMemo(() => [ALL_AGENTS, ...agentOptions], [agentOptions]);

  // Any change of a filter clears the date message
  const handleFiltersChange = (next) => {
    setFilters(next);
    if (dateError) setDateError("");
  };

  const handleSearch = () => {
    const message = validateDates(filters);
    setDateError(message);
    if (message) return;
    load(filters);
  };

  return (
    <div className="h-[100dvh] w-full overflow-hidden bg-[#0A6BFB] font-sans">
      <div className="flex h-full w-full md:gap-3 md:p-3">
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
            <AprFilters
              value={filters}
              onChange={handleFiltersChange}
              onSearch={handleSearch}
              onExport={() => exportAprCsv(rows)}
              exportDisabled={loading || rows.length === 0}
              agents={dropdownAgents}
              busy={loading}
              error={dateError}
            />

            {error && (
              <div
                role="alert"
                className="flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[13px] font-normal leading-[1.5] text-red-600"
              >
                <span>{error}</span>
                <button type="button" onClick={handleSearch} className="font-semibold hover:underline">
                  Retry
                </button>
              </div>
            )}

            <AprSummary summary={summary} loading={loading} />
            <AprReportTable
              rows={rows}
              loading={loading}
              emptyText={searched ? "No records found" : HINT_TEXT}
            />
          </main>
        </div>
      </div>

      <MobileNavDrawer open={showNavDrawer} onClose={() => setShowNavDrawer(false)} />
    </div>
  );
}