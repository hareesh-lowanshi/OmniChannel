import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import Sidebar from "../../components/Sidebar";
import Header from "../../components/Header";
import MobileNavDrawer from "../../components/MobileNavDrawer";
import BroadcastFilters from "../../components/BroadcastFilters";
import BroadcastStatsGrid from "../../components/BroadcastStatsGrid";
import CreateCampaignButton from "../../components/CreateCampaignButton";
import ReportTable, {
  campaignColumns,
  dateColumns,
  recipientColumns,
  templateColumns,
} from "../../components/ReportTable";

import { getBroadcastAnalytics } from "../../services/api";
import { mapBroadcastReport } from "../../utils/broadcastReports";

const headerData = {
  title: "Broadcast Reports",
  subtitle: "Campaign, template, date-wise, and recipient delivery analytics.",
  user: { initials: "JD", name: "John Doe", email: "john.doe@foentricks.com" },
};

const ALL_CAMPAIGNS = { value: "", label: "All Campaigns" };
const defaultFilters = () => ({ campaign: "", from: "", to: "" });

/* ---------------- CSV export (built in the browser from recipient rows) ---------------- */
const csvCell = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;

function exportRecipientsCsv(rows) {
  const head = ["Campaign", "Phone", "Name", "Status", "Sent", "Delivered", "Read", "Error"];
  const body = rows.map((r) => [r.campaign, r.phone, r.name, r.status, r.sent, r.delivered, r.read, r.error]);
  const csv = [head, ...body].map((line) => line.map(csvCell).join(",")).join("\n");

  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "broadcast-recipients.csv";
  a.click();
  URL.revokeObjectURL(url);
}

export default function BroadcastReports() {
  const navigate = useNavigate();
  const [showNavDrawer, setShowNavDrawer] = useState(false);

  const [filters, setFilters] = useState(defaultFilters);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async (f, signal) => {
    setLoading(true);
    try {
      const res = await getBroadcastAnalytics({ ...f, signal });
      if (signal?.aborted) return;
      setReport(mapBroadcastReport(res));
      setError("");
    } catch (e) {
      if (signal?.aborted) return;
      setError(e.message || "Something went wrong.");
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (filters.from && filters.to && filters.from > filters.to) {
      toast.error("The From date cannot be after the To date.");
      return;
    }
    const controller = new AbortController();
    load(filters, controller.signal);
    return () => controller.abort();
  }, [filters, load]);

  const campaignOptions = useMemo(
    () => [
      ALL_CAMPAIGNS,
      ...(report?.campaigns ?? []).map((c) => ({ value: String(c.id), label: c.campaign })),
    ],
    [report]
  );

  const handleReset = () => setFilters(defaultFilters());

  const recipients = report?.recipients ?? [];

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
            onOpenMobileNav={() => setShowNavDrawer(true)}
            actions={<CreateCampaignButton />}
          />

          <main className="min-h-0 min-w-0 flex-1 space-y-3 overflow-y-auto overflow-x-hidden p-3 md:p-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {error && (
              <div role="alert" className="flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-600">
                <span>{error}</span>
                <button type="button" onClick={() => load(filters)} className="font-semibold hover:underline">Retry</button>
              </div>
            )}

            <BroadcastFilters
              value={filters}
              onChange={setFilters}
              onRefresh={handleReset}
              onExport={() => exportRecipientsCsv(recipients)}
              campaigns={campaignOptions}
              busy={loading}
              exportDisabled={loading || recipients.length === 0}
            />

            <BroadcastStatsGrid stats={report?.stats} loading={loading} />

            <ReportTable
              title="Campaign Report"
              columns={campaignColumns}
              rows={report?.campaigns}
              loading={loading}
              minWidth={1000}
            />
            <ReportTable
              title="Template Analytics"
              columns={templateColumns}
              rows={report?.templates}
              loading={loading}
              minWidth={800}
            />
            <ReportTable
              title="Date-wise Analytics"
              columns={dateColumns}
              rows={report?.dates}
              loading={loading}
              minWidth={800}
            />
            <ReportTable
              title="Recipient Delivery"
              columns={recipientColumns}
              rows={report?.recipients}
              loading={loading}
              minWidth={900}
            />
          </main>
        </div>
      </div>

      <MobileNavDrawer open={showNavDrawer} onClose={() => setShowNavDrawer(false)} />
    </div>
  );
}