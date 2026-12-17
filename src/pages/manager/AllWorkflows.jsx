import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { Plus } from "lucide-react";

import Sidebar from "../../components/Sidebar";
import Header from "../../components/Header";
import MobileNavDrawer from "../../components/MobileNavDrawer";
import CreateWorkflowButton from "../../components/CreateWorkflowButton";
import WorkflowsFilters from "../../components/WorkflowsFilters";
import WorkflowsTable from "../../components/WorkflowsTable";
import ConfirmDialog from "../../components/ConfirmDialog";

import { deleteFlow, getFlows } from "../../services/api";
import { flowDesignerPath } from "../../utils/flows";
import { toWorkflow } from "../../utils/workflows";

const PAGE_SIZE = 10;

const headerData = {
  title: "All Workflows",
  subtitle: "Manage AI agent workflows here",
};

export default function AllWorkflows() {
  const navigate = useNavigate();
  const [showNavDrawer, setShowNavDrawer] = useState(false);

  const [workflows, setWorkflows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [channel, setChannel] = useState("all"); // "all" or a channel name
  const [status, setStatus] = useState("all"); // "all" | "published" | "draft"
  const [page, setPage] = useState(1);
  const [confirmWorkflow, setConfirmWorkflow] = useState(null); // workflow waiting for the Delete confirmation

  // true while the DELETE request runs, so a double click does not send it twice
  const deletingRef = useRef(false);

  // GET /manager/flows (signal: cancels the request when the page closes)
  const load = useCallback(async (signal) => {
    try {
      setLoading(true);
      setError("");
      const rows = await getFlows({ signal });
      if (signal?.aborted) return;
      setWorkflows(rows.map(toWorkflow));
    } catch (err) {
      if (signal?.aborted) return;
      const message = err.message || "Could not load the workflows.";
      setError(message);
      toast.error(message);
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal);
    return () => controller.abort();
  }, [load]);

  // channel chips come from the data, so a new channel shows up by itself
  const channels = useMemo(() => [...new Set(workflows.map((f) => f.channel).filter(Boolean))], [workflows]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return workflows.filter((f) => {
      if (channel !== "all" && f.channel !== channel) return false;
      if (status !== "all" && f.status !== status) return false;
      if (!q) return true;
      return [f.name, f.description, f.channel, `#${f.id}`, ...f.keywords].some((v) => String(v ?? "").toLowerCase().includes(q));
    });
  }, [workflows, search, channel, status]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const rows = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  // any change of a filter goes back to page 1
  const withReset = (setter) => (value) => {
    setter(value);
    setPage(1);
  };

  // Create New Workflow: opens a blank workflow in the designer, it is created when it is saved there
  const handleCreate = () => navigate(flowDesignerPath("new"));

  // Open: the flow designer, with the flow id in the URL
  const handleOpen = (workflow) => navigate(flowDesignerPath(workflow.id));

  // Delete (after the confirmation): DELETE /manager/flows/:id, then the row is removed from the list.
  // If the API fails, the dialog stays open and the error is shown, so Delete can be tried again.
  const handleDelete = async () => {
    const workflow = confirmWorkflow;
    if (!workflow || deletingRef.current) return;

    deletingRef.current = true;
    try {
      await deleteFlow(workflow.id);
      setWorkflows((list) => list.filter((f) => f.id !== workflow.id));
      toast.success(`"${workflow.name}" deleted.`);
      setConfirmWorkflow(null);
    } catch (err) {
      toast.error(err.message || "Could not delete the workflow.");
    } finally {
      deletingRef.current = false;
    }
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
            showAddContact={false}
            showProfileOnMobile
            onRefresh={() => load()}
            actions={
              // header button sirf desktop pe; mobile pe neeche floating button hai
              <div className="hidden md:block">
                <CreateWorkflowButton onCreate={handleCreate} />
              </div>
            }
            onOpenMobileNav={() => setShowNavDrawer(true)}
          />

          {/* max-md:pb-24 => mobile pe floating button pagination ko na dhake */}
          <main className="min-h-0 flex-1 overflow-y-auto p-3 max-md:pb-24 md:p-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <section className="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_1px_6px_rgba(15,23,42,0.04)]">
              <WorkflowsFilters
                search={search}
                onSearch={withReset(setSearch)}
                channels={channels}
                channel={channel}
                onChannel={withReset(setChannel)}
                status={status}
                onStatus={withReset(setStatus)}
              />

              <WorkflowsTable
                rows={rows}
                total={filtered.length}
                loading={loading}
                error={error}
                onRetry={() => load()}
                page={safePage}
                pageCount={pageCount}
                onPageChange={(p) => setPage(Math.min(Math.max(1, p), pageCount))}
                onOpen={handleOpen}
                onDelete={setConfirmWorkflow}
              />
            </section>
          </main>
        </div>
      </div>

      {/* mobile floating "Create New Workflow" (desktop pe header wala button hi rahega) */}
      <button
        type="button"
        onClick={handleCreate}
        className="fixed bottom-4 right-4 z-30 flex h-10 items-center gap-1.5 rounded-xl bg-[#0A6BFB] px-4 text-[13px] font-semibold text-white shadow-[0_6px_16px_rgba(10,107,251,0.3)] transition active:bg-blue-700 md:hidden"
      >
        <Plus className="h-4 w-4" />
        Create Workflow
      </button>

      {confirmWorkflow && (
        <ConfirmDialog
          message={`Delete "${confirmWorkflow.name}"? This can't be undone.`}
          confirmLabel="Delete"
          onConfirm={handleDelete}
          onCancel={() => setConfirmWorkflow(null)}
        />
      )}

      <MobileNavDrawer open={showNavDrawer} onClose={() => setShowNavDrawer(false)} />
    </div>
  );
}