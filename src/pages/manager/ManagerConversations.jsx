import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";

import Sidebar from "../../components/Sidebar";
import Header from "../../components/Header";
import MobileNavDrawer from "../../components/MobileNavDrawer";
import ManagerConversationList from "../../components/ManagerConversationList";
import ManagerChatPanel from "../../components/ManagerChatPanel";
import {
  assignManagerConversation,
  closeManagerConversation,
  getAgents,
  getManagerConversationMessages,
  getManagerConversations,
} from "../../services/api";
import { mapMessages } from "../../utils/agentWorkspace";
import { mapManagerAgents, mapManagerConversations } from "../../utils/managerConversations";
import { getWaTemplates, getWhatsappTemplates } from "../../services/api";

// Same shell and panel wrapper as AgentWorkspace
const panelWrap = "min-h-0 min-w-0 flex-col [&>*]:min-h-0 [&>*]:flex-1";

export default function ManagerConversations() {
  const [showNavDrawer, setShowNavDrawer] = useState(false);

  // Server data
  const [conversations, setConversations] = useState([]);
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [rawMessages, setRawMessages] = useState([]); // rows of the messages API

  const [tab, setTab] = useState("OPEN"); // "OPEN" | "QUEUED" | "CLOSED" (the `filter` of the API)
  const [activeChat, setActiveChat] = useState(null); // the conversation that is open in the chat panel

  // Below xl only one panel is visible at a time: "list" | "chat"
  const [mobileView, setMobileView] = useState("list");

  const controllerRef = useRef(null);
  const activeId = activeChat?.id ?? null;

  // Loads the conversation list of a tab. Never throws (errors go to a toast).
  const loadConversations = useCallback(async (currentTab) => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    setLoading(true);

    try {
      const data = await getManagerConversations({ filter: currentTab, signal: controller.signal });
      if (controller.signal.aborted) return;
      setConversations(mapManagerConversations(data, currentTab));
    } catch (e) {
      if (controller.signal.aborted) return;
      toast.error(e.message || "Could not load conversations.");
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }, []);

  // Reload the list when the tab changes
  useEffect(() => {
    setConversations([]);
    loadConversations(tab);
  }, [tab, loadConversations]);

  // Cancel a request that is still running when the page is left
  useEffect(() => () => controllerRef.current?.abort(), []);

  // Agents for the "Assign to..." dropdown
  useEffect(() => {
    const controller = new AbortController();
    getAgents({ signal: controller.signal })
      .then((data) => setAgents(mapManagerAgents(data)))
      .catch(() => {});
    return () => controller.abort();
  }, []);

  // Load the messages of the chat that is open in the chat panel
  useEffect(() => {
    setRawMessages([]);
    if (activeId == null) return undefined;

    const controller = new AbortController();
    getManagerConversationMessages(activeId, { signal: controller.signal })
      .then((data) => setRawMessages(Array.isArray(data) ? data : []))
      .catch((e) => {
        if (!controller.signal.aborted) toast.error(e.message || "Could not load messages.");
      });

    return () => controller.abort();
  }, [activeId]);

    const [templates, setTemplates] = useState([]);

  // Pehle agent wali API, manager ko permission na ho to manager wali
  useEffect(() => {
    getWhatsappTemplates()
      .catch(() => getWaTemplates())
      .then((data) => setTemplates(Array.isArray(data) ? data : []))
      .catch((e) => console.warn("Templates load failed:", e.message));
  }, []);

  const messages = useMemo(
    () =>
      mapMessages(rawMessages).map((msg) => {
        const templateId = rawMessages.find((r) => r.id === msg.id)?.template_id;
        if (templateId == null || msg.file?.url) return msg;

        const t = templates.find((x) => String(x.id) === String(templateId));
        if (t?.header_type !== "IMAGE" || !t.default_header_media_url) return msg;

        return { ...msg, file: { name: t.name, url: t.default_header_media_url, kind: "image", size: "" } };
      }),
    [rawMessages, templates]
  );

  // Card click / View Chat
  const handleView = (conversation) => {
    setActiveChat(conversation);
    setMobileView("chat");
  };

  // POST /manager/conversation/:id/assign { agentId }. Returns true when it worked.
  const handleAssign = async (id, agent) => {
    try {
      await assignManagerConversation(id, agent.id);
      toast.success(`Conversation #${id} assigned to ${agent.name}.`);
      await loadConversations(tab);
      return true;
    } catch (e) {
      toast.error(e.message || "Could not assign the conversation.");
      return false;
    }
  };

  // POST /manager/conversation/:id/close, then the list is loaded again
  const handleClose = async (id) => {
    try {
      await closeManagerConversation(id);
      toast.success(`Conversation #${id} closed.`);
      setActiveChat((prev) => (prev && prev.id === id ? { ...prev, status: "CLOSED" } : prev));
      await loadConversations(tab);
    } catch (e) {
      toast.error(e.message || "Could not close the conversation.");
    }
  };

  return (
    <div className="h-[100dvh] w-full overflow-hidden bg-[#0A6BFB]">
      <div className="flex h-full w-full md:gap-3 md:p-3">
        <div className="hidden h-full md:block">
          <Sidebar onOpenMenu={() => setShowNavDrawer(true)} />
        </div>

        <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden bg-[#EEF2F8] md:rounded-2xl">
          {/* On mobile the chat view has its own top bar, so the page header hides there */}
          <div className={mobileView === "list" ? "" : "hidden xl:block"}>
            <Header
              title="Manager Workspace"
              subtitle="Workspace overview"
              showAddContact={false}
              showProfileOnMobile
              onOpenMobileNav={() => setShowNavDrawer(true)}
              titleClassName="truncate text-slate-900 text-[14px] font-semibold md:text-base md:font-semibold md:leading-normal"
            />
          </div>

          <main className="flex min-h-0 flex-1 flex-col gap-3 md:px-5 md:pb-4 md:pt-3">
            {/* xl+: list 400px | chat fills the rest. Below xl: one panel at a time */}
            <div className="grid min-h-0 flex-1 grid-cols-1 grid-rows-[minmax(0,1fr)] gap-2 xl:grid-cols-[400px_minmax(0,1fr)]">
              <div className={`${mobileView === "list" ? "flex" : "hidden"} ${panelWrap} xl:flex`}>
                <ManagerConversationList
                  conversations={conversations}
                  agents={agents}
                  activeId={activeId}
                  loading={loading}
                  tab={tab}
                  onTabChange={setTab}
                  onView={handleView}
                  onAssign={handleAssign}
                  onClose={handleClose}
                />
              </div>

              <div className={`${mobileView === "chat" ? "flex" : "hidden"} ${panelWrap} xl:flex`}>
                <ManagerChatPanel
                  key={activeId ?? "empty"}
                  conversation={activeChat}
                  messages={messages}
                  closed={activeChat?.status === "CLOSED"}
                  onBack={() => setMobileView("list")}
                />
              </div>
            </div>
          </main>
        </div>
      </div>

      <MobileNavDrawer
        open={showNavDrawer}
        onClose={() => setShowNavDrawer(false)}
        activeItem="conversations"
        onNavigate={() => setShowNavDrawer(false)}
      />
    </div>
  );
}