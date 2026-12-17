import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import * as XLSX from "xlsx";

import Sidebar from "../../components/Sidebar";
import Header from "../../components/Header";
import MobileNavDrawer from "../../components/MobileNavDrawer";
import TemplateMasterPanel from "../../components/TemplateMasterPanel";
import CampaignPanel from "../../components/CampaignPanel";
import { getWaTemplates, getBroadcastCampaigns, createBroadcastCampaign } from "../../services/api";
import { mapWaTemplates, mapBroadcastCampaigns, toCampaignPayload } from "../../utils/whatsappCampaigns";

const TITLE_CLASS = "truncate font-['Archivo'] text-[14px] font-semibold leading-6 tracking-normal text-black md:text-[18px]";
const headerData = {
  title: "WhatsApp Campaigns",
  subtitle: "Sync WhatsApp templates, create broadcasts, and track delivery.",
  user: { initials: "JD", name: "John Doe", email: "john.doe@foentricks.com" },
};
const EMPTY_RECIPIENT = { phone: "", name: "", bodyParams: "" };
const DEFAULT_SENDING = { batchSize: 5, minDelayMs: 1500, maxDelayMs: 6000, dailyLimit: 50 };

const cleanPhone = (value) => String(value ?? "").replace(/\D/g, "");
// Same phone number is added only once
const mergeRecipients = (current, incoming) => {
  const map = new Map(current.map((r) => [r.phone, r]));
  incoming.forEach((r) => map.set(r.phone, r));
  return [...map.values()];
};

export default function WhatsAppCampaigns() {
  const [showNavDrawer, setShowNavDrawer] = useState(false);
  const [templates, setTemplates] = useState([]);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [safeSending, setSafeSending] = useState(DEFAULT_SENDING);
  const [campaignName, setCampaignName] = useState("");
  const [fileName, setFileName] = useState("");
  const [recipient, setRecipient] = useState(EMPTY_RECIPIENT);
  const [recipients, setRecipients] = useState([]);
  const [scheduleLater, setScheduleLater] = useState(false);
  const [scheduledAt, setScheduledAt] = useState("");
  const [campaigns, setCampaigns] = useState([]);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");

  const loadData = useCallback(async ({ signal } = {}) => {
    setLoading(true);
    try {
      const [templateRes, campaignRes] = await Promise.all([
        getWaTemplates({ signal }),
        getBroadcastCampaigns({ signal }),
      ]);
      if (signal?.aborted) return;
      const list = mapWaTemplates(templateRes);
      setTemplates(list);
      setSelectedTemplate((prev) =>
        list.find((t) => t.id === prev?.id) ?? list.find((t) => t.status === "approved") ?? null
      );
      setCampaigns(mapBroadcastCampaigns(Array.isArray(campaignRes) ? campaignRes : campaignRes?.data || campaignRes?.campaigns));
      setError("");
    } catch (e) {
      if (!signal?.aborted) setError(e.message || "Failed to load WhatsApp data.");
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadData({ signal: controller.signal });
    return () => controller.abort();
  }, [loadData]);

  const handleAddRecipient = () => {
    const phone = cleanPhone(recipient.phone);
    if (phone.length < 10) return toast.error("Please enter a valid phone number.");
    setRecipients((prev) => mergeRecipients(prev, [{ ...recipient, phone }]));
    setRecipient(EMPTY_RECIPIENT);
  };

  const handleImportFile = async (file) => {
    try {
      const wb = XLSX.read(await file.arrayBuffer(), { type: "array", raw: true, codepage: 65001 });
      const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { defval: "" });
      const list = rows
        .map((row) => {
          // Header matching ignores case and spaces: "Phone", "body Params" also work
          const r = Object.fromEntries(
            Object.entries(row).map(([k, v]) => [k.toLowerCase().replace(/[\s_]/g, ""), v])
          );
          return {
            phone: cleanPhone(r.phone),
            name: String(r.name ?? "").trim(),
            bodyParams: String(r.bodyparams ?? "").trim(),
          };
        })
        .filter((r) => r.phone.length >= 10);

      if (!list.length) return toast.error("No valid phone numbers found in the file.");
      setRecipients((prev) => mergeRecipients(prev, list));
      setFileName(file.name);
      const skipped = rows.length - list.length;
      toast.success(`${list.length} rows imported${skipped ? `, ${skipped} skipped` : ""}.`);
    } catch {
      toast.error("Could not read the file.");
    }
  };

  const handleToggleSchedule = (next) => {
    setScheduleLater(next);
    if (!next) setScheduledAt("");
  };

  const handleRefresh = () => {
    setSafeSending(DEFAULT_SENDING);
    setRecipients([]);
    setRecipient(EMPTY_RECIPIENT);
    setCampaignName("");
    setFileName("");
    handleToggleSchedule(false);
  };

  const validate = () => {
    if (!campaignName.trim()) return "Please enter a campaign name.";
    if (!selectedTemplate) return "Please select a template.";
    if (selectedTemplate.status !== "approved") return "Please select an approved template.";
    if (!recipients.length) return "Please add at least one recipient.";
    if (Object.values(safeSending).some((v) => !(Number(v) >= 1))) return "Safe Sending values must be 1 or more.";
    if (Number(safeSending.minDelayMs) > Number(safeSending.maxDelayMs)) return "Min delay cannot be more than max delay.";
    if (scheduleLater && !(new Date(scheduledAt).getTime() > Date.now())) return "Please choose a future date and time.";
    return "";
  };

  const handleCreateCampaign = async () => {
    const message = validate();
    if (message) return toast.error(message);

    setCreating(true);
    try {
      await createBroadcastCampaign(
        toCampaignPayload({ campaignName: campaignName.trim(), selectedTemplate, safeSending, recipients, scheduleLater, scheduledAt })
      );
      toast.success(scheduleLater ? "Campaign scheduled successfully." : "Campaign created successfully.");
      handleRefresh();
      await loadData();
    } catch (e) {
      toast.error(e.message || "Could not create campaign.");
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="h-[100dvh] w-full overflow-hidden bg-[#0A6BFB] font-sans">
      <div className="flex h-full w-full md:gap-3 md:p-3">
        <div className="hidden h-full md:block"><Sidebar /></div>
        <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden bg-[#EEF2F8] md:rounded-2xl">
          <Header {...headerData} showAddContact={false} showProfileOnMobile onOpenMobileNav={() => setShowNavDrawer(true)} titleClassName={TITLE_CLASS} />
          {error && (
            <div role="alert" className="mx-4 mt-3 flex justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-600">
              <span>{error}</span>
              <button type="button" onClick={() => loadData()} className="font-semibold hover:underline">Retry</button>
            </div>
          )}
          <main className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4 lg:flex-row lg:overflow-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <TemplateMasterPanel templates={templates} selectedId={selectedTemplate?.id} onSelect={setSelectedTemplate} loading={loading} />
            <section className="min-w-0 flex-1 rounded-xl bg-white p-5 lg:overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <CampaignPanel
                safeSending={safeSending}
                onSafeSendingChange={(key, value) => setSafeSending((v) => ({ ...v, [key]: value }))}
                campaignName={campaignName}
                onCampaignNameChange={setCampaignName}
                selectedTemplate={selectedTemplate}
                fileName={fileName}
                onImportFile={handleImportFile}
                recipient={recipient}
                onRecipientChange={setRecipient}
                onAddRecipient={handleAddRecipient}
                onClearRecipient={() => setRecipient(EMPTY_RECIPIENT)}
                recipients={recipients}
                onDeleteRecipient={(index) => setRecipients((prev) => prev.filter((_, i) => i !== index))}
                scheduleLater={scheduleLater}
                onToggleSchedule={handleToggleSchedule}
                scheduledAt={scheduledAt}
                onScheduledAtChange={setScheduledAt}
                onRefresh={handleRefresh}
                onCreateCampaign={handleCreateCampaign}
                creating={creating}
                campaigns={campaigns}
                loadingHistory={loading}
              />
            </section>
          </main>
        </div>
      </div>
      <MobileNavDrawer open={showNavDrawer} onClose={() => setShowNavDrawer(false)} />
    </div>
  );
}