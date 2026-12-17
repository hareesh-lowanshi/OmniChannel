import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";

import Sidebar from "../../components/Sidebar";
import Header from "../../components/Header";
import MobileNavDrawer from "../../components/MobileNavDrawer";
import EmailCampaignTable from "../../components/EmailCampaignTable";
import CreateEmailCampaignButton from "../../components/CreateEmailCampaignButton";

import {
  getEmailCampaigns,
  deleteEmailCampaign,
  getEmailCampaignReport,
} from "../../services/api";
import { mapEmailCampaigns } from "../../utils/emailCampaigns";

const headerData = {
  title: "Email Campaigns",
  subtitle: "Configure your email campaign",
  user: {
    initials: "JD",
    name: "John Doe",
    email: "john.doe@foentricks.com",
  },
};

export default function EmailBroadcast() {
  const [showNavDrawer, setShowNavDrawer] = useState(false);
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadCampaigns = useCallback(async (signal) => {
    setLoading(true);
    try {
      const res = await getEmailCampaigns({ signal });
      if (signal?.aborted) return;
      setCampaigns(mapEmailCampaigns(res));
      setError("");
    } catch (e) {
      if (signal?.aborted) return;
      setError(e.message || "Failed to load email campaigns.");
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadCampaigns(controller.signal);
    return () => controller.abort();
  }, [loadCampaigns]);

  const handleCreate = () => {
    loadCampaigns();
  };

  const handleReport = async (campaign) => {
    try {
      const report = await getEmailCampaignReport(campaign.id);
      toast.success(`Report loaded for "${campaign.name}" (Status: ${report?.status || 'COMPLETED'})`);
    } catch (e) {
      toast.error(e.message || "Could not load campaign report.");
    }
  };

  const handleDelete = async (campaign) => {
    if (
      !window.confirm(
        `Delete "${campaign.name}"? This cannot be undone.`
      )
    ) {
      return;
    }

    try {
      await deleteEmailCampaign(campaign.id);
      setCampaigns((current) =>
        current.filter((item) => item.id !== campaign.id)
      );
      toast.success(`"${campaign.name}" deleted successfully.`);
    } catch (e) {
      toast.error(e.message || "Could not delete campaign.");
    }
  };

  return (
    <div className="h-[100dvh] w-full overflow-hidden bg-[#0A6BFB] font-sans">
      <div className="flex h-full w-full md:gap-3 md:p-3">
        <div className="hidden h-full shrink-0 md:block">
          <Sidebar />
        </div>

        <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden bg-[#EEF2F8] md:rounded-2xl">
          <Header
            {...headerData}
            showAddContact={false}
            onOpenMobileNav={() => setShowNavDrawer(true)}
            actions={<CreateEmailCampaignButton onCreate={handleCreate} />}
          />

          <main className="min-h-0 flex-1 overflow-y-auto p-3 md:p-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {error && (
              <div role="alert" className="mb-3 flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-600">
                <span>{error}</span>
                <button type="button" onClick={() => loadCampaigns()} className="font-semibold hover:underline">Retry</button>
              </div>
            )}

            <section className="rounded-xl border border-slate-200/80 bg-white p-3 md:p-4">
              <EmailCampaignTable
                campaigns={campaigns}
                onReport={handleReport}
                onDelete={handleDelete}
                loading={loading}
              />
            </section>
          </main>
        </div>
      </div>

      <MobileNavDrawer
        open={showNavDrawer}
        onClose={() => setShowNavDrawer(false)}
      />
    </div>
  );
}