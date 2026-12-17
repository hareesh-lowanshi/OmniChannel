import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Plus } from "lucide-react";

import Sidebar from "../../components/Sidebar";
import Header from "../../components/Header";
import MobileNavDrawer from "../../components/MobileNavDrawer";
import PauseCodeCard from "../../components/PauseCodeCard";
import PauseCodeModal from "../../components/PauseCodeModal";
import CreatePauseCodeButton from "../../components/CreatePauseCodeButton";

import { getPauseCodes, createPauseCode, updatePauseCode, deletePauseCode } from "../../services/api";
import { mapPauseCodes, toPayload } from "../../utils/pauseCodes";

const headerData = {
  title: "Pause Codes",
  subtitle: "Manage pause codes masters",
  user: { initials: "JD", name: "John Doe", email: "john.doe@foentricks.com" },
};

export default function PauseCodes() {
  const [showNavDrawer, setShowNavDrawer] = useState(false);

  const [pauseCodes, setPauseCodes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(null); // pause code being edited
  const [creating, setCreating] = useState(false); // mobile floating button => create modal

  // Fetches the list; never throws (errors go to the banner)
  const load = useCallback(async ({ silent = false, signal } = {}) => {
    if (!silent) setLoading(true);
    try {
      const data = await getPauseCodes({ signal });
      if (signal?.aborted) return;
      setPauseCodes(mapPauseCodes(data));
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

  // The modal shows the error itself if these throw.
  // The list is re-fetched afterwards so it always matches the backend.
  const handleCreate = async (form) => {
    await createPauseCode(toPayload(form));
    toast.success("Pause code created successfully.");
    await load({ silent: true });
  };

  const handleUpdate = async (form) => {
    await updatePauseCode(editing.id, toPayload(form));
    toast.success("Pause code updated successfully.");
    await load({ silent: true });
  };

  const handleDelete = async (pauseCode) => {
    if (!window.confirm(`Delete "${pauseCode.name}"? This cannot be undone.`)) return;
    try {
      await deletePauseCode(pauseCode.id);
      toast.success(`"${pauseCode.name}" deleted successfully.`);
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
                <CreatePauseCodeButton onCreate={handleCreate} />
              </div>
            }
          />

          {/* max-md:pb-24 => mobile pe floating button last card ke Edit / Delete buttons ko na dhake */}
          <main className="min-h-0 flex-1 overflow-y-auto p-3 max-md:pb-24 md:p-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <section className="rounded-xl border border-slate-200/70 bg-white p-3 md:min-h-[447px] md:p-[17px]">
              <h2 className="text-[15px] font-medium leading-6 tracking-[-0.44px] text-[#0A0A0A] md:text-[17.5px] md:leading-[24.5px]">
                Pause Codes
              </h2>

              {error && (
                <div
                  role="alert"
                  className="mt-3 flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[11px] text-red-600"
                >
                  <span>{error}</span>
                  <button type="button" onClick={() => load()} className="font-semibold hover:underline">
                    Retry
                  </button>
                </div>
              )}

              {loading && <p className="mt-10 text-center text-xs text-slate-400">Loading...</p>}
              {!loading && !error && pauseCodes.length === 0 && (
                <p className="mt-10 text-center text-xs text-slate-400">No pause codes found</p>
              )}

              {/* 1 column on mobile, 2 on sm, 3 on lg, 4 on xl (cards stretch to fill each column) */}
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 md:mt-7 lg:grid-cols-3 xl:grid-cols-4">
                {pauseCodes.map((p) => (
                  <PauseCodeCard key={p.id} pauseCode={p} onEdit={setEditing} onDelete={handleDelete} />
                ))}
              </div>
            </section>
          </main>
        </div>
      </div>

      {/* mobile floating "Create Pause Code" (desktop pe header wala button hi rahega) */}
      <button
        type="button"
        onClick={() => setCreating(true)}
        className="fixed bottom-4 right-4 z-30 flex h-10 items-center gap-1.5 rounded-xl bg-[#0A6BFB] px-4 text-[12px] font-semibold text-white shadow-[0_6px_16px_rgba(10,107,251,0.3)] transition active:bg-blue-700 md:hidden"
      >
        <Plus className="h-4 w-4" />
        Create Pause Code
      </button>

      {/* create (mobile floating button) */}
      <PauseCodeModal open={creating} onClose={() => setCreating(false)} onSubmit={handleCreate} />

      {/* edit */}
      <PauseCodeModal
        open={!!editing}
        initial={editing}
        onClose={() => setEditing(null)}
        onSubmit={handleUpdate}
      />

      <MobileNavDrawer open={showNavDrawer} onClose={() => setShowNavDrawer(false)} />
    </div>
  );
}