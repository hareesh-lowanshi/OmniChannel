import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { Plus } from "lucide-react";

import Sidebar from "../../components/Sidebar";
import Header from "../../components/Header";
import MobileNavDrawer from "../../components/MobileNavDrawer";
import QueueFiltersBar from "../../components/QueueFiltersBar";
import NotificationMasterBanner from "../../components/NotificationMasterBanner";
import NotificationMasterModal from "../../components/NotificationMasterModal";
import ConfirmDialog from "../../components/ConfirmDialog"; // existing shared dialog (rendered only when needed)
import QueueCard from "../../components/QueueCard";
import CreateQueueButton from "../../components/CreateQueueButton";
import CreateQueueModal from "../../components/CreateQueueModal";

import {
  createNotificationMaster,
  createQueue,
  deleteNotificationMaster,
  deleteQueue,
  getNotificationMasters,
  getQueues,
  updateNotificationMaster,
  updateQueue,
} from "../../services/api";
import { toISODate } from "../../utils/dashboard";
import { mapQueues, toPayload } from "../../utils/queues";
import {
  mapNotificationMasters,
  toNotificationPayload,
  toTogglePayload,
} from "../../utils/notificationMasters";

const DEFAULT_RANGE_DAYS = 7;

// Figma text styles for the header title and subtitle (Archivo)
const TITLE_CLASS = "truncate font-['Archivo'] text-[16px] font-semibold leading-6 tracking-normal text-black md:text-[18px]";
const SUBTITLE_CLASS = "hidden truncate font-['Archivo'] text-[14px] font-normal leading-6 tracking-normal text-[#002150] md:block";

const headerData = {
  title: "WhatsApp Chat Queue Dashboard",
  subtitle: "Manage your chats here.",
  user: { initials: "JD", name: "John Doe", email: "john.doe@foentricks.com" },
};

const defaultFrom = () => {
  const d = new Date();
  d.setDate(d.getDate() - DEFAULT_RANGE_DAYS);
  return toISODate(d);
};

export default function WhatsAppChatDashboard() {
  const [showNavDrawer, setShowNavDrawer] = useState(false);
  const [showCreate, setShowCreate] = useState(false); // create-queue modal (mobile floating button)

  const [queues, setQueues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(null); // queue being edited

  // Notification Master
  const [masters, setMasters] = useState([]);
  const [mastersLoading, setMastersLoading] = useState(true);
  const [mastersError, setMastersError] = useState("");
  const [mastersOpen, setMastersOpen] = useState(false);
  // { master: null } = create modal, { master: {...} } = edit modal, null = closed
  const [masterModal, setMasterModal] = useState(null);
  const [disableTarget, setDisableTarget] = useState(null);

  // The date range is not sent to the API yet (the backend does not take date params)
  const [dateFrom, setDateFrom] = useState(defaultFrom);
  const [dateTo, setDateTo] = useState(() => toISODate(new Date()));
  const [search, setSearch] = useState("");

  // Fetches the list; never throws (errors go to the banner)
  const load = useCallback(async ({ silent = false, signal } = {}) => {
    if (!silent) setLoading(true);
    try {
      const data = await getQueues({ signal });
      if (signal?.aborted) return;
      setQueues(mapQueues(data));
      setError("");
    } catch (e) {
      if (signal?.aborted) return;
      setError(e.message || "Something went wrong.");
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  // Fetches the notification masters; never throws (errors show inside the panel)
  const loadMasters = useCallback(async ({ silent = false, signal } = {}) => {
    if (!silent) setMastersLoading(true);
    try {
      const data = await getNotificationMasters({ signal });
      if (signal?.aborted) return;
      setMasters(mapNotificationMasters(data));
      setMastersError("");
    } catch (e) {
      if (signal?.aborted) return;
      setMastersError(e.message || "Could not load notification templates.");
    } finally {
      if (!signal?.aborted) setMastersLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    load({ signal: controller.signal });
    loadMasters({ signal: controller.signal });
    return () => controller.abort();
  }, [load, loadMasters]);

  // Re-fetches the list after a change so it always matches the backend
  const reload = async () => {
    await load({ silent: true });
  };

  const retry = () => {
    load();
  };

  // Client-side search by queue name or code
  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return queues;
    return queues.filter((qu) => qu.name.toLowerCase().includes(q) || qu.code.toLowerCase().includes(q));
  }, [queues, search]);

  // The modal shows the error itself if these throw.
  const handleCreate = async (form) => {
    await createQueue(toPayload(form));
    toast.success("Queue created successfully.");
    await reload();
  };

  const handleUpdate = async (form) => {
    await updateQueue(editing.id, toPayload(form));
    toast.success("Queue updated successfully.");
    await reload();
  };

  const handleDelete = async (queue) => {
    if (!window.confirm(`Delete "${queue.name}"? This cannot be undone.`)) return;
    try {
      await deleteQueue(queue.id);
      toast.success(`"${queue.name}" deleted successfully.`);
      await reload();
    } catch (e) {
      toast.error(e.message || "Could not delete. Please try again.");
    }
  };

  /* ---------- Notification Master handlers ---------- */

  // Create or edit (the modal shows the error itself if this throws)
  const handleSaveMaster = async (form) => {
    const payload = toNotificationPayload(form);
    if (masterModal?.master) {
      await updateNotificationMaster(masterModal.master.id, payload);
      toast.success("Notification master updated successfully.");
    } else {
      await createNotificationMaster(payload);
      toast.success("Notification master created successfully.");
    }
    await loadMasters({ silent: true });
  };

  // DELETE only disables the master on the backend
  const confirmDisableMaster = async () => {
    const target = disableTarget;
    try {
      await deleteNotificationMaster(target.id);
      toast.success(`"${target.name}" disabled successfully.`);
      await loadMasters({ silent: true });
    } catch (e) {
      toast.error(e.message || "Could not disable. Please try again.");
    } finally {
      setDisableTarget(null);
    }
  };

  const handleEnableMaster = async (master) => {
    try {
      await updateNotificationMaster(master.id, toTogglePayload(master, true));
      toast.success(`"${master.name}" enabled successfully.`);
      await loadMasters({ silent: true });
    } catch (e) {
      toast.error(e.message || "Could not enable. Please try again.");
    }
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
            actions={
              <div className="hidden md:block">
                <CreateQueueButton onCreate={handleCreate} />
              </div>
            }
            titleClassName={TITLE_CLASS}
            subtitleClassName={SUBTITLE_CLASS}
          />

          {/* overflow-x-hidden: nothing inside can push the page sideways on small screens */}
          <main className="min-h-0 min-w-0 flex-1 space-y-3 overflow-y-auto overflow-x-hidden p-3 md:p-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {/* heading + filters */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <h1 className="text-[18px] font-medium leading-6 tracking-normal text-black md:text-[20px]">
                  Queue Management
                </h1>
                <p className="text-xs text-slate-500">Routing rules, capacity and drop behaviour for every WhatsApp queue.</p>
              </div>
              <div className="w-full min-w-0 md:ml-auto md:w-auto">
                <QueueFiltersBar
                  dateFrom={dateFrom}
                  dateTo={dateTo}
                  onDateChange={({ dateFrom: f, dateTo: t }) => {
                    setDateFrom(f);
                    setDateTo(t);
                  }}
                  search={search}
                  onSearchChange={setSearch}
                />
              </div>
            </div>

            <NotificationMasterBanner
              masters={masters}
              loading={mastersLoading}
              error={mastersError}
              open={mastersOpen}
              onToggle={() => setMastersOpen((v) => !v)}
              onAdd={() => setMasterModal({ master: null })}
              onEdit={(m) => setMasterModal({ master: m })}
              onDisable={setDisableTarget}
              onEnable={handleEnableMaster}
            />

            {error && (
              <div
                role="alert"
                className="flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-600"
              >
                <span>{error}</span>
                <button type="button" onClick={retry} className="font-semibold hover:underline">
                  Retry
                </button>
              </div>
            )}

            {loading && <p className="py-8 text-center text-xs text-slate-400">Loading...</p>}
            {!loading && !error && visible.length === 0 && (
              <p className="py-8 text-center text-xs text-slate-400">No queues found</p>
            )}

            <div className="min-w-0 space-y-3">
              {visible.map((q) => (
                <QueueCard key={q.id} queue={q} onEdit={setEditing} onDelete={handleDelete} />
              ))}
            </div>
          </main>
        </div>
      </div>

      {/* mobile floating "Create Queue" (desktop pe header wala button hi rahega) */}
      <button
        type="button"
        onClick={() => setShowCreate(true)}
        className="fixed bottom-4 right-4 z-30 flex h-10 items-center gap-1.5 rounded-xl bg-[#0A6BFB] px-4 text-[13px] font-semibold text-white shadow-[0_6px_16px_rgba(10,107,251,0.3)] transition active:bg-blue-700 md:hidden"
      >
        <Plus className="h-4 w-4" />
        Create Queue
      </button>

      {/* create queue (mobile floating button) */}
      <CreateQueueModal
        open={showCreate}
        onClose={() => setShowCreate(false)}
        onSubmit={handleCreate}
      />

      {/* edit queue */}
      <CreateQueueModal
        open={!!editing}
        initial={editing}
        onClose={() => setEditing(null)}
        onSubmit={handleUpdate}
      />

      {/* create / edit notification master */}
      <NotificationMasterModal
        open={!!masterModal}
        initial={masterModal?.master ?? null}
        onClose={() => setMasterModal(null)}
        onSubmit={handleSaveMaster}
      />

      {/* disable notification master */}
      {disableTarget && (
        <ConfirmDialog
          message={`Disable notification master "${disableTarget.name}"?`}
          confirmLabel="Disable"
          onCancel={() => setDisableTarget(null)}
          onConfirm={confirmDisableMaster}
        />
      )}

      <MobileNavDrawer open={showNavDrawer} onClose={() => setShowNavDrawer(false)} />
    </div>
  );
}