import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import Sidebar from "../../components/Sidebar";
import Header from "../../components/Header";
import MobileNavDrawer from "../../components/MobileNavDrawer";
import TemplatesFilterBar from "../../components/TemplatesFilterBar";
import TemplatesTable from "../../components/TemplatesTable";
import TemplatePreviewPhone from "../../components/TemplatePreviewPhone";
import CreateTemplateButton from "../../components/CreateTemplateButton";

import {
  checkWaTemplateQuality,
  createWaTemplate,
  deleteWaTemplate,
  getWaTemplates,
} from "../../services/api";
import { mapWaTemplates } from "../../utils/waTemplates";

// Figma text style for the header title (Archivo)
const TITLE_CLASS = "truncate font-['Archivo'] text-[16px] font-semibold leading-6 tracking-normal text-black md:text-[18px]";

const headerData = {
  title: "WhatsApp Templates",
  subtitle: "Create, submit, delete, sync approval status, and monitor template quality.",
  user: { initials: "JD", name: "John Doe", email: "john.doe@foentricks.com" },
};

// TODO: update these when the manager menu items / routes are final
const routeByMenuId = {
  contacts: "/manager/contacts",
  dashboard: "/agent",
  profile: "/profile",
};

const STATUS_OPTIONS = ["All Status", "Approved", "Pending", "Rejected"];
const QUALITY_OPTIONS = ["All Quality", "Pending", "Green", "Yellow", "Red"];

export default function WhatsAppTemplates() {
  const navigate = useNavigate();
  const [showNavDrawer, setShowNavDrawer] = useState(false);

  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const [checkingId, setCheckingId] = useState(null); // template whose quality check is running

  const [filters, setFilters] = useState({ search: "", status: "All Status", quality: "All Quality" });

  const controllerRef = useRef(null);

  // Fetches the templates; never throws (errors go to the banner).
  const load = useCallback(async () => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;

    setLoading(true);
    try {
      const data = await getWaTemplates({ signal: controller.signal });
      if (controller.signal.aborted) return;
      const list = mapWaTemplates(data);
      setTemplates(list);
      // keep the current selection if it still exists, otherwise select the first template
      setSelectedId((prev) => (list.some((t) => t.id === prev) ? prev : list[0]?.id ?? null));
      setError("");
    } catch (e) {
      if (controller.signal.aborted) return;
      setError(e.message || "Something went wrong.");
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }, []);

  // Load when the page opens; cancel a request that is still running when the page is left
  useEffect(() => {
    load();
    return () => controllerRef.current?.abort();
  }, [load]);

  // Filters work on the loaded list, so typing / changing a dropdown updates the table instantly
  const visible = useMemo(() => {
    const q = filters.search.trim().toLowerCase();
    return templates.filter((t) => {
      const matchStatus = filters.status === "All Status" || t.status === filters.status.toLowerCase();
      const matchQuality = filters.quality === "All Quality" || t.quality === filters.quality.toLowerCase();
      const matchSearch =
        !q || [t.name, t.preview, t.language].some((v) => String(v).toLowerCase().includes(q));
      return matchStatus && matchQuality && matchSearch;
    });
  }, [templates, filters]);

  const selected = templates.find((t) => t.id === selectedId);

  // The modal catches errors thrown here and shows them inside itself
  const handleCreate = async (data) => {
    await createWaTemplate(data);
    setSelectedId(null); // after the reload, the first (newest) template gets selected
    await load();
  };

  // Checks the quality on the server, then reloads the list to show the updated status / quality
  const handleCheck = async (t) => {
    setCheckingId(t.id);
    try {
      await checkWaTemplateQuality(t.id);
      await load();
    } catch (e) {
      setError(e.message || "Could not check the template quality.");
    } finally {
      setCheckingId(null);
    }
  };

  const handleDelete = async (t) => {
    if (!window.confirm(`Delete "${t.name}"? This cannot be undone.`)) return;
    try {
      await deleteWaTemplate(t.id);
      const rest = templates.filter((x) => x.id !== t.id);
      setTemplates(rest);
      if (selectedId === t.id) setSelectedId(rest[0]?.id ?? null);
      setError("");
    } catch (e) {
      setError(e.message || "Could not delete the template.");
    }
  };

  return (
    <div className="h-[100dvh] w-full overflow-hidden bg-[#0A6BFB]">
      {/* mobile: no outer padding/gap; desktop (md+): p-3 gap-3 */}
      <div className="flex h-full w-full md:gap-3 md:p-3">
        {/* Sidebar is shown on desktop only; hidden on mobile */}
        <div className="hidden h-full md:block">
          {/* Hover / click on the box button opens the drawer */}
          <Sidebar onOpenMenu={() => setShowNavDrawer(true)} />
        </div>

        <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden bg-[#EEF2F8] md:rounded-2xl">
          <Header
            {...headerData}
            showAddContact={false}
            showProfileOnMobile
            onOpenMobileNav={() => setShowNavDrawer(true)}
            actions={
              <div className="hidden md:block">
                <CreateTemplateButton onCreate={handleCreate} />
              </div>
            }
            titleClassName={TITLE_CLASS}
          />

          <main className="min-h-0 min-w-0 flex-1 space-y-3 overflow-y-auto overflow-x-hidden p-3 pb-20 md:p-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <TemplatesFilterBar
              value={filters}
              onChange={setFilters}
              onSearch={load} // filters apply live; the Search button refreshes the list from the server
              statuses={STATUS_OPTIONS}
              qualities={QUALITY_OPTIONS}
              busy={loading}
            />

            {error && (
              <div
                role="alert"
                className="flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[13px] leading-[1.5] text-red-600"
              >
                <span>{error}</span>
                <button type="button" onClick={load} className="font-semibold hover:underline">
                  Retry
                </button>
              </div>
            )}

            <div className="flex flex-col gap-3 lg:flex-row lg:items-start">
              <TemplatesTable
                templates={visible}
                selectedId={selectedId}
                onSelect={(t) => setSelectedId(t.id)}
                onCheck={handleCheck}
                onDelete={handleDelete}
                checkingId={checkingId}
                loading={loading}
              />
              <TemplatePreviewPhone template={selected} />
            </div>
          </main>
        </div>
      </div>

      {/* mobile floating "Create Template" (desktop pe header wala button hi rahega) */}
      <div className="fixed bottom-4 right-4 z-30 md:hidden">
        <CreateTemplateButton onCreate={handleCreate} />
      </div>

      <MobileNavDrawer
        open={showNavDrawer}
        onClose={() => setShowNavDrawer(false)}
        activeItem=""
        onNavigate={(id) => {
          setShowNavDrawer(false);
          const path = routeByMenuId[id];
          if (path) navigate(path);
        }}
      />
    </div>
  );
}