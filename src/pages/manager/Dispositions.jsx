import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Plus } from "lucide-react";

import Sidebar from "../../components/Sidebar";
import Header from "../../components/Header";
import MobileNavDrawer from "../../components/MobileNavDrawer";
import DispositionTable from "../../components/DispositionTable";
import DispositionDetailCard from "../../components/DispositionDetailCard";
import DispositionModal from "../../components/DispositionModal";
import CreateDispositionButton from "../../components/CreateDispositionButton";

import {
  getDispositions,
  createDisposition,
  updateDisposition,
  deleteDisposition,
} from "../../services/api";
import { mapDispositions, toPayload } from "../../utils/dispositions";

const headerData = {
  title: "Dispositions",
  subtitle: "Manage WhatsApp dispositions for this tenant.",
  user: { initials: "JD", name: "John Doe", email: "john.doe@foentricks.com" },
};

export default function Dispositions() {
  const [showNavDrawer, setShowNavDrawer] = useState(false);

  const [dispositions, setDispositions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const [editing, setEditing] = useState(null); // disposition being edited
  const [creating, setCreating] = useState(false); // mobile floating button ka modal

  // Fetches the list; never throws (errors go to the banner).
  // Keeps the current selection if it still exists, otherwise selects the first item.
  const load = useCallback(async ({ silent = false, signal } = {}) => {
    if (!silent) setLoading(true);
    try {
      const data = await getDispositions({ signal });
      if (signal?.aborted) return;
      const list = mapDispositions(data);
      setDispositions(list);
      setSelectedId((prev) => (list.some((d) => d.id === prev) ? prev : list[0]?.id ?? null));
      setError("");
    } catch (e) {
      if (signal?.aborted) return;
      setError(e.message || "Something went wrong.");
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    load({ signal: controller.signal });
    return () => controller.abort();
  }, [load]);

  const selected = dispositions.find((d) => d.id === selectedId);

  // The modal shows the error itself if these throw.
  // The list is re-fetched afterwards so it always matches the backend.
  const handleCreate = async (form) => {
    await createDisposition(toPayload(form));
    toast.success("Disposition created successfully.");
    await load({ silent: true });
  };

  const handleUpdate = async (form) => {
    await updateDisposition(editing.id, toPayload(form));
    toast.success("Disposition updated successfully.");
    await load({ silent: true });
  };

  const handleDelete = async (d) => {
    if (!window.confirm(`Delete "${d.name}"? This cannot be undone.`)) return;
    try {
      await deleteDisposition(d.id);
      toast.success(`"${d.name}" deleted successfully.`);
      await load({ silent: true });
    } catch (e) {
      toast.error(e.message || "Could not delete. Please try again.");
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
              // header button sirf desktop pe; mobile pe neeche floating button hai
              <div className="hidden md:block">
                <CreateDispositionButton onCreate={handleCreate} />
              </div>
            }
          />

          {/* max-md:pb-24 => mobile pe floating button content ko na dhake */}
          <main className="min-h-0 flex-1 overflow-y-auto p-3 max-md:pb-24 md:p-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {error && (
              <div
                role="alert"
                className="mb-3 flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-600"
              >
                <span>{error}</span>
                <button type="button" onClick={() => load()} className="font-semibold hover:underline">
                  Retry
                </button>
              </div>
            )}

            <div className="flex flex-col gap-3 lg:flex-row lg:items-start">
              <DispositionTable
                dispositions={dispositions}
                selectedId={selectedId}
                onSelect={setSelectedId}
                onEdit={setEditing}
                onDelete={handleDelete}
                loading={loading}
              />
              {selected && (
                <DispositionDetailCard disposition={selected} onEdit={setEditing} onDelete={handleDelete} />
              )}
            </div>
          </main>
        </div>
      </div>

      {/* mobile floating "Create Disposition" */}
      <button
        type="button"
        onClick={() => setCreating(true)}
        className="fixed bottom-4 right-4 z-30 flex h-10 items-center gap-1.5 rounded-xl bg-[#0A6BFB] px-4 text-[11px] font-semibold text-white shadow-[0_6px_16px_rgba(10,107,251,0.3)] transition active:bg-blue-700 md:hidden"
      >
        <Plus className="h-4 w-4" />
        Create Disposition
      </button>

      {/* create (mobile) */}
      <DispositionModal open={creating} onClose={() => setCreating(false)} onSubmit={handleCreate} />

      {/* edit */}
      <DispositionModal
        open={!!editing}
        initial={editing}
        onClose={() => setEditing(null)}
        onSubmit={handleUpdate}
      />

      <MobileNavDrawer open={showNavDrawer} onClose={() => setShowNavDrawer(false)} />
    </div>
  );
}