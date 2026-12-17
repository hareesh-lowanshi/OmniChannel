import { useCallback, useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";

import Sidebar from "../../components/Sidebar";
import Header from "../../components/Header";
import MobileNavDrawer from "../../components/MobileNavDrawer";
import ChannelList from "../../components/ChannelList";
import ChannelConfigForm from "../../components/ChannelConfigForm";

import { getChannelConfigs, saveChannelConfig } from "../../services/api";
import { buildSaveBody, mapChannelConfigs } from "../../utils/channelConfigs";

// Figma text style for the header title (Archivo)
const TITLE_CLASS = "truncate font-['Archivo'] text-[16px] font-semibold leading-6 tracking-normal text-black md:text-[18px]";

const headerData = {
  title: "Channel Configuration",
  subtitle: "Manage tenant-wise settings for WhatsApp, Instagram, Facebook, Telegram, and Web Chat.",
  user: { initials: "JD", name: "John Doe", email: "john.doe@foentricks.com" },
};

export default function ChannelConfiguration() {
  const [showNavDrawer, setShowNavDrawer] = useState(false);

  const [channels, setChannels] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const controllerRef = useRef(null);

  // Loads the channel list; never throws (errors go to the banner).
  // A newer request cancels the older one, so a slow response cannot overwrite a fresh one.
  // `silent` = refresh after a save without showing the loading state.
  const load = useCallback(async ({ silent = false } = {}) => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;

    if (!silent) setLoading(true);
    try {
      const res = await getChannelConfigs({ signal: controller.signal });
      if (controller.signal.aborted) return;
      const mapped = mapChannelConfigs(res);
      setChannels(mapped);
      // Keep the current selection if it still exists, otherwise select the first channel
      setSelectedId((current) => (mapped.some((c) => c.id === current) ? current : mapped[0]?.id ?? ""));
      setError("");
    } catch (e) {
      if (controller.signal.aborted) return;
      setError(e.message || "Something went wrong.");
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }, []);

  // Load the channels when the page opens; cancel a running request when the page is left
  useEffect(() => {
    load();
    return () => controllerRef.current?.abort();
  }, [load]);

  const selected = channels.find((c) => c.id === selectedId);

  // Saves the selected channel, then reloads the list so the form always shows server values
  const save = async (values, active, successMessage) => {
    try {
      await saveChannelConfig(selected.id, buildSaveBody(selected, values, active));
      toast.success(successMessage);
      await load({ silent: true });
    } catch (e) {
      toast.error(e.message || "Could not save. Please try again.");
    }
  };

  const handleSave = (values) => save(values, selected.active, "Settings saved");

  // The status toggle saves the last saved values, so unsaved form edits are not sent by accident
  const handleToggleActive = (next) =>
    save(selected.values, next, next ? "Channel activated" : "Channel deactivated");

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

          <main className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-3 md:p-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {error && (
              <div
                role="alert"
                className="flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[13px] font-normal leading-[1.5] text-red-600"
              >
                <span>{error}</span>
                <button type="button" onClick={() => load()} className="font-semibold hover:underline">
                  Retry
                </button>
              </div>
            )}

            {loading && channels.length === 0 && (
              <p className="py-10 text-center text-[13px] font-normal text-[#868C98]">Loading...</p>
            )}

            {!loading && !error && channels.length === 0 && (
              <p className="py-10 text-center text-[13px] font-normal text-[#868C98]">No channels available</p>
            )}

            {/* list on the left, form on the right (stacked on mobile) */}
            {channels.length > 0 && (
              <div className="flex flex-col gap-3 lg:flex-row lg:items-start">
                <ChannelList channels={channels} selectedId={selectedId} onSelect={setSelectedId} />

                {selected && (
                  <ChannelConfigForm
                    channel={{
                      name: selected.configName,
                      subtitle: selected.configSubtitle,
                      active: selected.active,
                      fields: selected.fields,
                      sections: selected.sections,
                      notes: selected.notes,
                      secretSet: selected.secretSet,
                    }}
                    values={selected.values}
                    onSave={handleSave}
                    onToggleActive={handleToggleActive}
                  />
                )}
              </div>
            )}
          </main>
        </div>
      </div>

      <MobileNavDrawer open={showNavDrawer} onClose={() => setShowNavDrawer(false)} />
    </div>
  );
}