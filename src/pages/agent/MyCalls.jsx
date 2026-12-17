import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";

import Sidebar from "../../components/Sidebar";
import Header from "../../components/Header";
import MobileNavDrawer from "../../components/MobileNavDrawer";
import CallStats from "../../components/CallStats";
import CallsTable from "../../components/CallsTable";
import CallWrapUp from "../../components/CallWrapUp";
import SendTemplateModal from "../../components/SendTemplateModal";
import CallWidget from "../../components/CallWidget";

import {
  getAgentDispositions,
  getAllCalls,
  getWhatsappTemplates,
  sendTemplateToCaller,
  updateCallDisposition,
} from "../../services/api";
import { outcomeLabel, toCall, toDateKey } from "../../utils/calls";

const headerData = {
  title: "My Calls",
  subtitle:
    "Calls made and received on your softphone. Filter any column — the totals below follow the filters, not just the rows on screen.",
};

const emptyFilters = {
  direction: "all",
  caller: "",
  extension: "",
  from: "",
  to: "",
  ringMin: "",
  ringMax: "",
  talkMin: "",
  talkMax: "",
  outcome: "all",
  notes: "",
};

const has = (value, q) => String(value ?? "").toLowerCase().includes(q.trim().toLowerCase());

export default function MyCalls() {
  const [showNavDrawer, setShowNavDrawer] = useState(false);

  const [calls, setCalls] = useState([]);
  const [rawDispositions, setRawDispositions] = useState([]);
  const [status, setStatus] = useState("loading"); // "loading" | "ready" | "failed"
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState(emptyFilters);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [activeId, setActiveId] = useState(null);

  // "Send WhatsApp template" dialog (the template list is loaded the first time it opens)
  const [templateCall, setTemplateCall] = useState(null);
  const [templates, setTemplates] = useState([]);
  const [tplStatus, setTplStatus] = useState("idle"); // "idle" | "loading" | "ready" | "failed"
  const [tplError, setTplError] = useState("");

  /* ---------------- load ---------------- */

  const load = useCallback(async (signal) => {
    setStatus("loading");
    setError("");
    try {
      const [callsResult, dispositionsResult] = await Promise.allSettled([
        getAllCalls({ signal }),
        getAgentDispositions({ signal }),
      ]);
      if (signal?.aborted) return;

      if (callsResult.status === "rejected") throw callsResult.reason;
      setCalls(callsResult.value.map(toCall));
      // dispositions only fill the Wrap-up dropdown; the page still works without them
      setRawDispositions(dispositionsResult.status === "fulfilled" ? dispositionsResult.value ?? [] : []);
      setStatus("ready");
    } catch (err) {
      if (signal?.aborted) return;
      setError(err?.message || "Could not load calls. Please try again.");
      setStatus("failed");
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal);
    return () => controller.abort();
  }, [load]);

  const loadTemplates = useCallback(async () => {
    setTplStatus("loading");
    setTplError("");
    try {
      const list = await getWhatsappTemplates();
      setTemplates(
        (Array.isArray(list) ? list : []).map((t) => ({
          id: t.id,
          name: t.name ?? t.template_name ?? String(t.id),
          language: t.language ?? t.language_code ?? "",
        }))
      );
      setTplStatus("ready");
    } catch (err) {
      setTplError(err?.message || "Could not load templates.");
      setTplStatus("failed");
    }
  }, []);

  const dispositions = useMemo(
    () =>
      rawDispositions.map((d) => ({
        id: d.id,
        name: d.name ?? d.disposition_name ?? d.label ?? d.title ?? String(d.code ?? d.id),
        code: d.code ?? d.disposition_code,
      })),
    [rawDispositions]
  );

  /* ---------------- filters, stats, paging ---------------- */

  // Filters run on ALL rows, so the stats cards and the page count follow them
  const filtered = useMemo(() => {
    const f = filters;
    return calls.filter((c) => {
      const day = toDateKey(c.startedAt);
      if (search && ![c.name, c.number, c.extension, c.notes, outcomeLabel(c.outcome)].some((v) => has(v, search))) return false;
      if (f.direction !== "all" && c.direction !== f.direction) return false;
      if (f.outcome !== "all" && c.outcome !== f.outcome) return false;
      if (f.caller && !has(c.name, f.caller) && !has(c.number, f.caller)) return false;
      if (f.extension && !has(c.extension, f.extension)) return false;
      if (f.notes && !has(c.notes, f.notes)) return false;
      if (f.from && day < f.from) return false;
      if (f.to && day > f.to) return false;
      if (f.ringMin !== "" && c.ringSec < Number(f.ringMin)) return false;
      if (f.ringMax !== "" && c.ringSec > Number(f.ringMax)) return false;
      if (f.talkMin !== "" && c.talkSec < Number(f.talkMin)) return false;
      if (f.talkMax !== "" && c.talkSec > Number(f.talkMax)) return false;
      return true;
    });
  }, [calls, filters, search]);

  const stats = useMemo(() => {
    const answered = filtered.filter((c) => c.outcome === "answered").length;
    const talkSec = filtered.reduce((sum, c) => sum + c.talkSec, 0);
    return {
      total: filtered.length,
      answered,
      missed: filtered.filter((c) => c.outcome === "missed").length,
      talkSec,
      avgSec: answered ? talkSec / answered : 0,
    };
  }, [filtered]);

  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, pages);
  const rows = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);
  const activeCall = calls.find((c) => c.id === activeId) ?? null;

  /* ---------------- handlers ---------------- */

  const handleFilter = (name, value) => {
    setFilters((f) => ({ ...f, [name]: value }));
    setPage(1);
  };
  const handleSearch = (value) => {
    setSearch(value);
    setPage(1);
  };

  const handleToggleSelect = (id) =>
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  const handleToggleAll = () =>
    setSelectedIds((prev) => {
      const next = new Set(prev);
      const allOn = rows.every((r) => next.has(r.id));
      rows.forEach((r) => (allOn ? next.delete(r.id) : next.add(r.id)));
      return next;
    });

  // TODO: softphone dial (no API given yet)
  const handleCall = (call) => toast(`Calling ${call.name || call.number}...`);

  // Wrap-up Save -> PUT /agent/calls/:id/disposition (errors are shown inside the panel)
  const handleSaveWrapUp = async ({ disposition, notes }) => {
    if (!activeCall) return;
    const match = dispositions.find((d) => String(d.id) === String(disposition));

    await updateCallDisposition(activeCall.id, {
      disposition_id: match?.id ?? null,
      disposition_code: match?.code,
      notes,
    });

    setCalls((list) =>
      list.map((c) => (c.id === activeCall.id ? { ...c, disposition: String(match?.id ?? ""), notes } : c))
    );
    toast.success("Wrap-up saved.");
    setActiveId(null);
  };

  const handleOpenTemplate = (call) => {
    setTemplateCall(call);
    if (tplStatus === "idle" || tplStatus === "failed") loadTemplates();
  };

  // Send => POST /agent/create-conversation, then POST /agent/send-template (errors are shown inside the dialog)
  const handleSendTemplate = async (template) => {
    try {
      await sendTemplateToCaller({
        name: templateCall.name || templateCall.number,
        phone: templateCall.number,
        template,
      });
    } catch (err) {
      // the backend puts the readable reason in `detail` (e.g. the WhatsApp error text)
      throw new Error(err?.data?.detail || err?.message || "Could not send the template. Please try again.");
    }
    toast.success("WhatsApp template sent.");
    setTemplateCall(null);
  };

  return (
    <div className="h-[100dvh] w-full overflow-hidden bg-[#0A6BFB]">
      <div className="flex h-full w-full md:gap-3 md:p-3">
        <div className="hidden h-full md:block">
          <Sidebar onOpenMenu={() => setShowNavDrawer(true)} />
        </div>

        <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden bg-[#EEF2F8] md:rounded-2xl">
          <Header
            {...headerData}
            mobileVariant="agent"
            showAddContact={false}
            showSoftphoneStatus={false}
            onOpenMobileNav={() => setShowNavDrawer(true)}
          />

          <main
            className={`min-h-0 flex-1 overflow-y-auto p-0 md:p-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
              activeCall ? "max-lg:pb-80" : ""
            }`}
          >
            {status === "failed" && (
              <div
                role="alert"
                className="m-3 flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-600 md:mx-0 md:mb-4 md:mt-0"
              >
                <span>{error}</span>
                <button type="button" onClick={() => load()} className="font-semibold hover:underline">
                  Retry
                </button>
              </div>
            )}

            {status === "loading" && <p className="py-10 text-center text-xs text-slate-400">Loading...</p>}

            {status === "ready" && (
              <>
                <CallStats stats={stats} />

                <div className="flex flex-col items-stretch gap-3 px-3 pb-3 md:mt-3 md:px-0 md:pb-0 lg:flex-row lg:items-start">
                  <CallsTable
                    rows={rows}
                    total={filtered.length}
                    page={safePage}
                    pageSize={pageSize}
                    onPageChange={(p) => setPage(Math.min(Math.max(1, p), pages))}
                    onPageSizeChange={(n) => {
                      setPageSize(n);
                      setPage(1);
                    }}
                    search={search}
                    onSearch={handleSearch}
                    filters={filters}
                    onFilter={handleFilter}
                    selectedIds={selectedIds}
                    onToggleSelect={handleToggleSelect}
                    onToggleAll={handleToggleAll}
                    activeId={activeId}
                    onRowClick={(row) => setActiveId(row.id === activeId ? null : row.id)}
                    onCall={handleCall}
                  />

                  {activeCall && (
                    <div className="fixed inset-x-0 bottom-0 z-30 lg:static lg:w-[340px] lg:shrink-0">
                      <CallWrapUp
                        key={activeCall.id}
                        call={activeCall}
                        dispositions={dispositions}
                        onSave={handleSaveWrapUp}
                        onSendTemplate={handleOpenTemplate}
                        onClose={() => setActiveId(null)}
                      />
                    </div>
                  )}
                </div>
              </>
            )}
          </main>
        </div>
      </div>

      {templateCall && (
        <SendTemplateModal
          call={templateCall}
          templates={templates}
          status={tplStatus}
          error={tplError}
          onRetry={loadTemplates}
          onSend={handleSendTemplate}
          onClose={() => setTemplateCall(null)}
        />
      )}

      <CallWidget />
      <MobileNavDrawer open={showNavDrawer} onClose={() => setShowNavDrawer(false)} />
    </div>
  );
}