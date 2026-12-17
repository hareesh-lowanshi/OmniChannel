import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Plus } from "lucide-react";

import Sidebar from "../../components/Sidebar";
import Header from "../../components/Header";
import MobileNavDrawer from "../../components/MobileNavDrawer";
import AddStorageButton from "../../components/AddStorageButton";
import StorageProviderList from "../../components/StorageProviderList";
import EditStorageForm from "../../components/EditStorageForm";
import ConfirmDialog from "../../components/ConfirmDialog";

import {
  createFileStorageConfig,
  disableFileStorageConfig,
  getFileStorageConfigs,
  updateFileStorageConfig,
} from "../../services/api";
import { mapFileStorageConfigs, toFileStorageCreatePayload, toFileStoragePayload } from "../../utils/fileStorage";

const headerData = {
  title: "File Storage Master",
  subtitle: "Configure where uploaded media is stored and which folders users may select.",
  user: { initials: "TM", name: "Tikam Mall", email: "tikam@1.com" },
};

export default function FileStorageMaster() {
  const [showNavDrawer, setShowNavDrawer] = useState(false);

  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const [creating, setCreating] = useState(false); // true => the Create Storage form is open instead of the edit form
  const [disableTarget, setDisableTarget] = useState(null); // storage waiting for the Disable confirmation

  // Fetches the storage configs; never throws (errors go to the banner).
  // silent: true => no "Loading..." flash (used after a save).
  const load = useCallback(async ({ silent = false, signal } = {}) => {
    if (!silent) setLoading(true);
    try {
      const data = await getFileStorageConfigs({ signal });
      if (signal?.aborted) return;
      const list = mapFileStorageConfigs(data);
      setProviders(list);
      // keep the current selection if it still exists, otherwise select the first provider
      setSelectedId((prev) => (list.some((p) => p.id === prev) ? prev : list[0]?.id ?? null));
      setError("");
    } catch (e) {
      if (signal?.aborted) return;
      setError(e.message || "Something went wrong.");
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  // Load when the page opens; cancel a request that is still running when the page is left
  useEffect(() => {
    const controller = new AbortController();
    load({ signal: controller.signal });
    return () => controller.abort();
  }, [load]);

  const selectedProvider = providers.find((p) => p.id === selectedId);

  // Choosing a provider in the list closes the Create Storage form and shows that provider's edit form
  const handleSelect = (id) => {
    setCreating(false);
    setSelectedId(id);
  };

  // Saves the selected provider; the form's values come from EditStorageForm
  const handleUpdate = async (form) => {
    try {
      await updateFileStorageConfig(selectedId, toFileStoragePayload(form));
      toast.success("Storage configuration saved successfully.");
      await load({ silent: true }); // refresh the list (e.g. the Default badge moves)
    } catch (e) {
      toast.error(e.message || "Could not save the storage configuration.");
    }
  };

  // Create Storage => POST /manager/file-storage-configs; the new storage is selected afterwards
  const handleCreate = async (form) => {
    try {
      const res = await createFileStorageConfig(toFileStorageCreatePayload(form));
      toast.success("Storage created successfully.");
      setCreating(false);
      setSelectedId(res?.data?.id ?? null);
      await load({ silent: true }); // refresh the list (e.g. the Default badge moves)
    } catch (e) {
      toast.error(e.message || "Could not create the storage.");
    }
  };

  // Disable (after the confirmation dialog) => DELETE /manager/file-storage-configs/:id; the storage stays as inactive
  const handleDisable = async () => {
    const target = disableTarget;
    try {
      await disableFileStorageConfig(target.id);
      toast.success(`"${target.name}" disabled.`);
      await load({ silent: true });
    } catch (e) {
      toast.error(e.message || "Could not disable the storage.");
    } finally {
      setDisableTarget(null);
    }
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
            actions={
              // header button sirf desktop pe; mobile pe neeche floating button hai
              <div className="hidden md:block">
                <AddStorageButton onAdd={() => setCreating(true)} />
              </div>
            }
          />

          {/* max-md:pb-24 => mobile pe floating button form ke Save / Disable buttons ko na dhake */}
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
              <StorageProviderList
                providers={providers}
                selectedId={creating ? null : selectedId}
                onSelect={handleSelect}
                loading={loading}
              />

              {creating ? (
                <EditStorageForm mode="create" onSave={handleCreate} />
              ) : (
                selectedProvider && (
                  <EditStorageForm
                    provider={selectedProvider}
                    onSave={handleUpdate}
                    onDisable={() => setDisableTarget(selectedProvider)}
                  />
                )
              )}
            </div>
          </main>
        </div>
      </div>

      {/* mobile floating "Add Storage" (desktop pe header wala button hi rahega; create form khulne par hide) */}
      {!creating && (
        <button
          type="button"
          onClick={() => setCreating(true)}
          className="fixed bottom-4 right-4 z-30 flex h-10 items-center gap-1.5 rounded-xl bg-[#0A6BFB] px-4 text-[11px] font-semibold text-white shadow-[0_6px_16px_rgba(10,107,251,0.3)] transition active:bg-blue-700 md:hidden"
        >
          <Plus className="h-4 w-4" />
          Add Storage
        </button>
      )}

      {disableTarget && (
        <ConfirmDialog
          message={`Disable storage "${disableTarget.name}"?`}
          confirmLabel="Disable"
          onConfirm={handleDisable}
          onCancel={() => setDisableTarget(null)}
        />
      )}

      <MobileNavDrawer open={showNavDrawer} onClose={() => setShowNavDrawer(false)} />
    </div>
  );
}