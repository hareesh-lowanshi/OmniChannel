import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";

import Sidebar from "../../components/Sidebar";
import Header from "../../components/Header";
import MobileNavDrawer from "../../components/MobileNavDrawer";

import FlowSetupPanel from "../../components/FlowSetupPanel";
import WorkflowCanvas from "../../components/WorkflowCanvas";
import InspectorPanel from "../../components/InspectorPanel";
// import CreateWorkflowButton from "../../components/CreateWorkflowButton";
import FlowWelcomeModal from "../../components/FlowWelcomeModal";
import { validateFlow } from "../../components/flowJson";
import { createFlow, getFlowById, updateFlow } from "../../services/api";
import { createdFlowId, flowDesignerPath, newFlow, toFlow, toFlowPayload } from "../../utils/flows";
import { hideFlowWelcome, isFlowWelcomeHidden } from "../../utils/flowWelcome";

const headerData = {
  title: "Flow Designer",
  subtitle: "Build, deploy, and manage AI agent workflows",
  user: { initials: "JD", name: "John Doe", email: "john.doe@foentricks.com" },
};

// Below lg the panels are slide-over drawers; at lg+ they sit in the grid as before
const drawerClass = (open, side) =>
  `${open ? "flex" : "hidden"} fixed inset-y-0 ${side} z-[100] w-[88%] max-w-[340px] bg-white shadow-2xl ` +
  "lg:static lg:z-auto lg:flex lg:w-auto lg:max-w-none lg:min-h-0 lg:bg-transparent lg:shadow-none";

// the part of a flow that Flow Setup edits and Save sends
const metaOf = (flow) => ({ name: flow.name, flowType: flow.flowType || "WEB", isActive: flow.isActive });

export default function FlowDesigner() {
  // /manager/flow-designer/new  ->  a blank workflow, created with POST on the first Save
  //                                 (the "new" route has no :id, so id is undefined there)
  // /manager/flow-designer/:id  ->  an existing workflow
  const { id } = useParams();
  const navigate = useNavigate();
  const isNew = !id || id === "new";

  const [showNavDrawer, setShowNavDrawer] = useState(false);
  const [showSetup, setShowSetup] = useState(false);
  const [showInspector, setShowInspector] = useState(false);

  // welcome guide: opens on a new workflow, unless "Do not show again" was ticked before
  const [showWelcome, setShowWelcome] = useState(false);

  // flow loaded from the API (mapped by toFlow): { id, name, status, definition: { start, steps, ui }, ... }
  const [flow, setFlow] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // name / channel / publish, edited in Flow Setup
  const [meta, setMeta] = useState({ name: "", flowType: "WEB", isActive: false });

  // the card selected on the canvas: { id, kind, data, isStart, startId } or null
  const [selected, setSelected] = useState(null);

  // lets the panels talk to the canvas (addStep, updateNode, setStart, deleteNode)
  const canvasRef = useRef(null);

  // true while the POST / PUT request runs, so a double click on Save does not send it twice
  const savingRef = useRef(false);

  // open the page: a blank workflow for "new", else GET the flow
  useEffect(() => {
    if (isNew) {
      const fresh = newFlow();
      setFlow(fresh);
      setMeta(metaOf(fresh));
      setError("");
      setLoading(false);
      return undefined;
    }

    let cancelled = false;

    (async () => {
      try {
        setLoading(true);
        setError("");
        const row = await getFlowById(id);
        if (cancelled) return;
        const loaded = toFlow(row);
        setFlow(loaded);
        setMeta(metaOf(loaded));
      } catch (err) {
        if (cancelled) return;
        const message = err.message || "Could not load the flow.";
        setError(message);
        toast.error(message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [id, isNew]);

  // the welcome guide opens whenever a new workflow is opened (button, menu or address),
  // not when an existing workflow is opened
  useEffect(() => {
    setShowWelcome(isNew && !isFlowWelcomeHidden());
  }, [isNew]);

  // the guide was closed; doNotShowAgain = the checkbox, saved in the browser
  const handleCloseWelcome = (doNotShowAgain) => {
    if (doNotShowAgain) hideFlowWelcome();
    setShowWelcome(false);
  };

  // "Create New Workflow": opens a blank workflow, nothing is created until it is saved
  const handleCreateWorkflow = () => navigate(flowDesignerPath("new"));

  // click on a step in Flow Setup: add the card, and close the drawer on mobile
  // (on lg+ the panel is always visible, so closing it changes nothing)
  const handleAddStep = (step) => {
    canvasRef.current?.addStep(step);
    setShowSetup(false);
  };

  // Save: receives the flow JSON { start, steps, ui } from the canvas.
  // New workflow  -> POST /manager/flows, then the page moves to /manager/flow-designer/<new id>
  // Existing one  -> PUT /manager/flows/:id
  const handleSaveFlow = async (flowJson) => {
    if (!flow || savingRef.current) return;

    if (!meta.name.trim()) {
      toast.error("Please enter a workflow name in Flow Setup.");
      return;
    }

    validateFlow(flowJson).forEach((issue) => toast(`⚠️ ${issue}`));

    savingRef.current = true;
    try {
      const payload = toFlowPayload({ flow, meta, definition: flowJson });

      if (isNew) {
        const newId = createdFlowId(await createFlow(payload));
        toast.success("Workflow created.");
        navigate(newId ? flowDesignerPath(newId) : "/manager/workflows", { replace: true });
      } else {
        await updateFlow(flow.id, payload);
        toast.success("Workflow saved.");
      }
    } catch (err) {
      toast.error(err.message || "Could not save the workflow.");
    } finally {
      savingRef.current = false;
    }
  };

  // Inspector -> canvas
  const handleInspectorChange = (patch, info) => {
    if (selected) canvasRef.current?.updateNode(selected.id, patch, info);
  };
  const handleSetStart = () => {
    if (selected) canvasRef.current?.setStart(selected.id);
  };
  const handleDeleteNode = () => {
    if (selected) canvasRef.current?.deleteNode(selected.id);
  };

  const closeDrawers = () => {
    setShowSetup(false);
    setShowInspector(false);
  };

  // changes when another workflow is opened, so the panel and the canvas start fresh
  const flowKey = flow ? flow.id ?? "new" : "loading";

  return (
    <div className="h-[100dvh] w-full overflow-hidden bg-[#0A6BFB] font-sans">
      {/* mobile: no outer padding/gap; desktop (md+): p-3 gap-3 */}
      <div className="flex h-full w-full md:gap-3 md:p-3">
        {/* Sidebar is shown on desktop only */}
        <div className="hidden h-full md:block">
          <Sidebar onOpenMenu={() => setShowNavDrawer(true)} />
        </div>

        {/* header + content in one rounded card */}
        <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden bg-[#EEF2F8] md:rounded-2xl">
          <Header
            {...headerData}
            showAddContact={false}
            onOpenMobileNav={() => setShowNavDrawer(true)}
            // actions={<CreateWorkflowButton onCreate={handleCreateWorkflow} />}
          />

          {/* mobile/tablet: canvas only, panels open as drawers; lg+: three columns */}
          <main className="min-h-0 flex-1 overflow-hidden p-3 md:p-4">
            <div className="grid h-full grid-cols-1 grid-rows-[minmax(0,1fr)] gap-3 lg:grid-cols-[260px_minmax(0,1fr)_260px] lg:gap-4">
              <div className={drawerClass(showSetup, "left-0")}>
                <FlowSetupPanel
                  key={flowKey}
                  meta={meta}
                  onMetaChange={(patch) => setMeta((m) => ({ ...m, ...patch }))}
                  onClose={() => setShowSetup(false)}
                  onAddStep={handleAddStep}
                />
              </div>

              {/* canvas: loading / error / flow (key reloads the canvas when the flow changes) */}
              {flow ? (
                <WorkflowCanvas
                  key={flowKey}
                  ref={canvasRef}
                  initialFlow={flow.definition}
                  onSave={handleSaveFlow}
                  onSelectNode={setSelected}
                  onOpenSetup={() => setShowSetup(true)}
                  onOpenInspector={() => setShowInspector(true)}
                />
              ) : (
                <section className="flex h-full min-h-0 w-full min-w-0 items-center justify-center rounded-2xl bg-white text-[13px] shadow-[0_1px_6px_rgba(15,23,42,0.06)]">
                  {loading ? (
                    <span className="text-slate-500">Loading flow...</span>
                  ) : (
                    <span className="px-4 text-center text-red-500">{error || "Flow not found."}</span>
                  )}
                </section>
              )}

              <div className={drawerClass(showInspector, "right-0")}>
                <InspectorPanel
                  node={selected}
                  onChange={handleInspectorChange}
                  onSetStart={handleSetStart}
                  onDelete={handleDeleteNode}
                  onClose={() => setShowInspector(false)}
                />
              </div>
            </div>
          </main>
        </div>
      </div>

      {/* backdrop for the mobile drawers */}
      {(showSetup || showInspector) && (
        <div className="fixed inset-0 z-[90] bg-slate-900/40 lg:hidden" onClick={closeDrawers} />
      )}

      <MobileNavDrawer open={showNavDrawer} onClose={() => setShowNavDrawer(false)} />

      {showWelcome && <FlowWelcomeModal onClose={handleCloseWelcome} />}
    </div>
  );
}