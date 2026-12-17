import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import Sidebar from "../../components/Sidebar";
import Header from "../../components/Header";
import AgentStatusBar from "../../components/AgentStatusBar";
import MobileNavDrawer from "../../components/MobileNavDrawer";
import ChatList from "../../components/ChatList";
import ChatWindow from "../../components/ChatWindow";
import HistoryPanel from "../../components/HistoryPanel";
import AddContactModal from "../../components/AddContactModal";
import CallWidget from "../../components/CallWidget";
import NewChatPopup from "../../components/NewChatPopup";
import { headerData } from "./mockData";

import { fetchProfile, selectAllowedChannels, selectHeaderUser } from "../../store/profileSlice";
import { fetchTemplates, selectTemplates } from "../../store/templatesSlice";
import {
  addUnread,
  clearUnread,
  dismissPopup,
  markAccepted,
  selectUnreadByConversation,
  selectWebchatPopups,
  setLastText,
  showPopup,
} from "../../store/webchatSlice";
import {
  closeConversation,
  createConversation,
  getAgentInbox,
  getAgentPauseCodes,
  getAgentQueues,
  getAgentsWithStatus,
  getConversationMessages,
  getConversationsByVisitor,
  getDashboardConversations,
  getFileStorageOptions,
  getWhatsappTemplate,
  loginQueue,
  logoutQueue,
  pauseAgent,
  resumeAgent,
  sendServerMedia,
  sendTemplate,
  transferConversation,
  updateConversationDisposition,
  uploadAgentMedia,
} from "../../services/api";
import { connectAgentSocket, markConversationRead, sendTextMessage, useAgentSocket } from "../../services/socket";
import { joinConversation, setAgentState, subscribeAgentEvents } from "../../services/agentSocket";
import { subscribeWebchat } from "../../services/webchatSocket";
import {
  DEFAULT_CHAT_FILTERS,
  TAB_STATUS,
  buildDashboardParams,
  mapAgents,
  mapHistory,
  mapInbox,
  mapMessages,
  mapPauseCodes,
  mapQueues,
  mapStorage,
  mediaKindOf,
} from "../../utils/agentWorkspace";
import { channelIdFromValue } from "../../utils/channels";
import { toCreatePayload } from "../../utils/contacts";
import { mapTemplates } from "../../utils/agentTemplates";

// Nav drawer menu item id => actual route
const routeByMenuId = {
  contacts: "/contacts",
  dashboard: "/agent",
  profile: "/profile",
};

// Socket events (by name) that make the open chat and the chat list load again
const REFRESH_EVENT = /message|conversation|inbox|status|chat/i;

// Events that only confirm something (the room join), so they need no reload
const NO_REFRESH_EVENT = /joined_conversation/i;

// Channel of a chat => id used by the header ChannelSelect ("whatsapp" | "chat")
const channelIdOf = (chat) => channelIdFromValue(chat?.contact?.channel);

const nowTime = () =>
  new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false });

// Message of an API response body, or the fallback text
const messageOf = (data, fallback) =>
  typeof data?.message === "string" && data.message.trim() ? data.message : fallback;

// true when the viewport matches the media query
function useMediaQuery(query) {
  const [matches, setMatches] = useState(
    () => typeof window !== "undefined" && window.matchMedia(query).matches
  );
  useEffect(() => {
    const mq = window.matchMedia(query);
    const onChange = (e) => setMatches(e.matches);
    setMatches(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [query]);
  return matches;
}

// Makes the direct child of a panel wrapper fill the wrapper
const panelWrap = "min-h-0 min-w-0 flex-col [&>*]:min-h-0 [&>*]:flex-1";

export default function AgentWorkspace() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const isXl = useMediaQuery("(min-width: 1280px)");
  const { connected } = useAgentSocket(); // changes on every (re)connect of the shared socket
  const user = useSelector(selectHeaderUser); // logged-in agent (name for the page heading)
  const allowedChannels = useSelector(selectAllowedChannels); // channels assigned to this agent
  const templates = useSelector(selectTemplates);
  const unreadByConversation = useSelector(selectUnreadByConversation);
  const popups = useSelector(selectWebchatPopups);
  const [channel, setChannel] = useState("whatsapp"); // channel picked in the header dropdown
  const [showNavDrawer, setShowNavDrawer] = useState(false);

  // Add Contact modal (opened from the floating button on mobile)
  const [showAddContact, setShowAddContact] = useState(false);

  // Server data
  const [chatList, setChatList] = useState([]);
  const [rawMessages, setRawMessages] = useState([]); // rows of the messages API
  const [pending, setPending] = useState([]); // bubbles that are shown while a send / upload is still running
  const [history, setHistory] = useState([]);
  const [agents, setAgents] = useState([]);
  const [queues, setQueues] = useState([]);
  const [pauseCodes, setPauseCodes] = useState([]);
  const [storage, setStorage] = useState(null); // default file storage for uploads
  const [extraTemplates, setExtraTemplates] = useState({}); // templates of messages that are not in the list

  // The tab decides the inbox status; the filters decide the search / date / disposition params
  const [tab, setTab] = useState("Open");
  const [filters, setFilters] = useState(DEFAULT_CHAT_FILTERS);
  const [activeId, setActiveId] = useState(null);

  // A card clicked in the History panel: its chat is shown in the chat window instead of the active chat
  const [historyChat, setHistoryChat] = useState(null);

  // Below xl only one panel is visible at a time: "list" | "chat" | "history"
  const [mobileView, setMobileView] = useState("list");

  // Agent state shown in the status bar. A freshly logged-in agent is "away" (timer runs);
  // Resume => "ready" (timer stops), Pause => "away" (timer restarts from 0).
  const [agentStatus, setAgentStatus] = useState("away");
  const [statusBusy, setStatusBusy] = useState(false);

  // Status bar: selected pause code id and selected queue id (strings from the <select>)
  const [pauseCodeId, setPauseCodeId] = useState("");
  const [queueId, setQueueId] = useState("");
  const [queueBusy, setQueueBusy] = useState(false); // true while a queue Login / Logout request runs

  const [error, setError] = useState("");
  const chatsControllerRef = useRef(null);
  const shownIdRef = useRef(null);
  const channelPickedRef = useRef(false); // true once the dropdown channel was set (by the agent or automatically)
  const openChatIdRef = useRef(null); // chat to open as soon as it is in the list (set by the popup's Accept)

  // Only the chats of the channel picked in the header dropdown are shown
  const visibleChats = useMemo(
    () => chatList.filter((c) => channelIdOf(c) === channel),
    [chatList, channel]
  );
  const activeChat = visibleChats.find((c) => c.id === activeId) ?? null;

  // Unread web chat messages, counted only for chats that are in this agent's list
  const webchatUnread = useMemo(
    () => chatList.reduce((sum, c) => sum + (unreadByConversation[String(c.id)] ?? 0), 0),
    [chatList, unreadByConversation]
  );

  // Chat list rows with the unread count: the larger of the server count and the live (socket) count
  const listChats = useMemo(
    () =>
      visibleChats.map((c) => ({
        ...c,
        unread: Math.max(c.unread ?? 0, unreadByConversation[String(c.id)] ?? 0),
      })),
    [visibleChats, unreadByConversation]
  );
  const visitorId = activeChat?.visitorId;

  // The chat that is open in the chat window
  const shownChat = historyChat ?? activeChat;
  const shownId = shownChat?.id ?? null;
  shownIdRef.current = shownId;
  const shownChannel = shownChat ? channelIdOf(shownChat) : null; // "whatsapp" | "chat"
  const closed = shownChat?.status ? shownChat.status === "CLOSED" : tab === "Closed";

  // Unread WhatsApp messages: server unread count of the WhatsApp chats in the list
  // (the open chat is skipped, because it is being read right now)
  const whatsappUnread = useMemo(
    () =>
      chatList.reduce(
        (sum, c) => (channelIdOf(c) === "whatsapp" && c.id !== shownId ? sum + (c.unread ?? 0) : sum),
        0
      ),
    [chatList, shownId]
  );

  const agentNames = useMemo(() => agents.map((a) => a.name), [agents]);

  // Queue chosen in the status bar (the page heading shows its name)
  const selectedQueue = useMemo(
    () => queues.find((q) => String(q.id) === String(queueId)) ?? null,
    [queues, queueId]
  );

  // Pause code chosen in the status bar (sent with Pause)
  const selectedPause = useMemo(
    () => pauseCodes.find((p) => String(p.id) === String(pauseCodeId)) ?? null,
    [pauseCodes, pauseCodeId]
  );

  // Once the pause codes are loaded, "AWAY" (or the first code) is selected by default
  useEffect(() => {
    if (pauseCodeId || pauseCodes.length === 0) return;
    const away = pauseCodes.find((p) => String(p.code).toUpperCase() === "AWAY") ?? pauseCodes[0];
    setPauseCodeId(String(away.id));
  }, [pauseCodes, pauseCodeId]);

  // Templates by id (the list from the store + templates fetched for messages that use another one)
  const templatesById = useMemo(() => {
    const map = {};
    templates.forEach((t) => {
      map[String(t.id)] = t;
    });
    return { ...map, ...extraTemplates };
  }, [templates, extraTemplates]);

  // Server messages + the bubbles that are still being sent / uploaded
  const messages = useMemo(
    () => [...mapMessages(rawMessages, templatesById), ...pending],
    [rawMessages, templatesById, pending]
  );

  // Runs an API call; on failure the message goes to the banner.
  // Returns { ok, data } where data is the response body.
  const run = async (fn) => {
    try {
      const data = await fn();
      setError("");
      return { ok: true, data };
    } catch (e) {
      setError(e.message || "Something went wrong.");
      return { ok: false, data: null };
    }
  };

  // Loads the chat list of a tab.
  // No filter params => /agent/inbox?status=OPEN | CLOSED | FOLLOWUP.
  // Filter params (date / disposition filter chosen) => /agent/dashboard/conversations.
  // Never throws (errors go to the banner).
  const loadChats = useCallback(async (currentTab, params) => {
    chatsControllerRef.current?.abort();
    const controller = new AbortController();
    chatsControllerRef.current = controller;
    const status = TAB_STATUS[currentTab];

    try {
      const data = params
        ? await getDashboardConversations({ ...params, signal: controller.signal })
        : await getAgentInbox({ status, signal: controller.signal });
      if (controller.signal.aborted) return;

      const mapped = mapInbox(data);
      // The inbox API already returns only the chats of the tab; the dashboard API does not,
      // so the tab is applied here for its data only.
      // Status is compared without case / "_" / "-" ("open", "FOLLOW_UP" and "FOLLOWUP" all match).
      const normalize = (s) => String(s).toUpperCase().replace(/[\s_-]/g, "");
      const list = params
        ? mapped.filter((c) => !c.status || normalize(c.status) === normalize(status))
        : mapped;
      setChatList(list);
      // Keep the open chat if it is still in the list, otherwise select the first one
      setActiveId((current) => (list.some((c) => c.id === current) ? current : list[0]?.id ?? null));
      setError("");
    } catch (e) {
      if (controller.signal.aborted) return;
      setError(e.message || "Could not load conversations.");
    }
  }, []);

  // Loads the queue list again (after Queue Login / Logout, so the Logged In / Logged Out state is fresh).
  // Never throws.
  const loadQueues = useCallback(async () => {
    try {
      setQueues(mapQueues(await getAgentQueues()));
    } catch {
      /* the old list stays */
    }
  }, []);

  // Serialized filter params ("null" until the user changes a filter): the effect below
  // only runs again when they really change
  const paramsKey = JSON.stringify(buildDashboardParams(filters));

  // Reload the list when the tab or the filters change (typing in the search box is debounced)
  useEffect(() => {
    const params = JSON.parse(paramsKey);
    const delay = params?.name || params?.mobile ? 400 : 0;
    const timer = setTimeout(() => loadChats(tab, params), delay);
    return () => clearTimeout(timer);
  }, [tab, paramsKey, loadChats]);

  // Reloads the list with the current tab and filters (after close / transfer / disposition / send / add contact)
  const reloadChats = () => loadChats(tab, JSON.parse(paramsKey));

  // Cancel a request that is still running when the page is left
  useEffect(() => () => chatsControllerRef.current?.abort(), []);

  // The profile (page heading) and the templates (template messages) are loaded once into the store
  useEffect(() => {
    dispatch(fetchProfile());
    dispatch(fetchTemplates());
  }, [dispatch]);

  // A different chat was selected in the list => leave the history chat
  useEffect(() => {
    setHistoryChat(null);
  }, [activeId]);

  // Load the messages of the chat that is open in the chat window
  useEffect(() => {
    setRawMessages([]);
    setPending([]);
    if (shownId == null) return undefined;

    const controller = new AbortController();
    getConversationMessages(shownId, { signal: controller.signal })
      .then((data) => setRawMessages(Array.isArray(data) ? data : []))
      .catch((e) => {
        if (!controller.signal.aborted) setError(e.message || "Could not load messages.");
      });

    return () => controller.abort();
  }, [shownId]);

  // Reloads the messages of a chat (after something was sent). Returns the list (null when the request
  // failed); the screen is only updated when that chat is still open.
  const reloadMessages = useCallback(async (id) => {
    try {
      const data = await getConversationMessages(id);
      const list = Array.isArray(data) ? data : [];
      if (shownIdRef.current === id) setRawMessages(list);
      return list;
    } catch {
      return null; // the next normal load will show the messages
    }
  }, []);

  // Used by the socket: loads the open chat and the chat list again
  const refreshRef = useRef(() => {});
  refreshRef.current = () => {
    if (shownIdRef.current != null) reloadMessages(shownIdRef.current);
    reloadChats();
  };

  // Live connection: any message / conversation / status event from the server refreshes the open chat
  // and the chat list (new customer messages, delivered / read ticks, read receipts, assignments).
  // Error events (send / join / read errors) show a toast.
  // The socket stays connected while the agent is logged in (see disconnectAgentSocket in services/socket.js).
  useEffect(() => {
    const socket = connectAgentSocket();
    if (!socket) return undefined;

    let timer;
    const onAny = (event, ...args) => {
      console.debug("[socket] ←", event, args[0]);

      if (/error/i.test(event)) {
        const data = args[0];
        const raw = data?.message ?? data?.error ?? data?.code ?? data;
        const text = typeof raw === "string" ? raw : "";
        if (text) toast.error(text);
        return;
      }
      if (NO_REFRESH_EVENT.test(event)) return;
      if (REFRESH_EVENT.test(event)) {
        clearTimeout(timer);
        timer = setTimeout(() => refreshRef.current(), 300);
      }
    };

    socket.onAny(onAny);
    return () => {
      clearTimeout(timer);
      socket.offAny(onAny);
    };
  }, []);

  // The inbox API only returns the chats of the agent's own channel (a web agent gets web chats, a WhatsApp
  // agent gets WhatsApp chats), so the dropdown starts on the channel of the first loaded chat.
  // If that channel is not assigned to the agent, the first assigned channel is used.
  useEffect(() => {
    if (channelPickedRef.current || chatList.length === 0) return;
    channelPickedRef.current = true;
    const first = channelIdOf(chatList[0]);
    setChannel(allowedChannels.includes(first) ? first : allowedChannels[0]);
  }, [chatList, allowedChannels]);

  // The selected channel must always be one of the agent's assigned channels (the assigned list can
  // arrive after the page opened, because it comes from the profile)
  useEffect(() => {
    if (allowedChannels.includes(channel)) return;
    channelPickedRef.current = true;
    setChannel(allowedChannels[0]);
  }, [allowedChannels, channel]);

  // Keep a chat of the selected channel open when the channel changes or the list reloads
  useEffect(() => {
    setActiveId((current) =>
      visibleChats.some((c) => c.id === current) ? current : visibleChats[0]?.id ?? null
    );
  }, [visibleChats]);

  // Accept in the popup: open the requested chat as soon as it is in the list
  useEffect(() => {
    const id = openChatIdRef.current;
    if (id == null) return;
    const match = visibleChats.find((c) => String(c.id) === String(id));
    if (!match) return;

    openChatIdRef.current = null;
    setActiveId(match.id);
    setHistoryChat(null);
    setMobileView("chat");
  }, [visibleChats]);

  // Opening a chat clears its unread counter and its popup, and tells the server that its messages were read
  // (read_at). Chats opened from the History panel are skipped: they can belong to other agents.
  useEffect(() => {
    if (shownId == null) return;
    dispatch(clearUnread(shownId));
    dispatch(dismissPopup(shownId));
    if (!historyChat) markConversationRead({ conversationId: shownId, channel: shownChannel });
  }, [shownId, shownChannel, historyChat, dispatch]);

  // Joins the room of the open chat ("agent:join_conversation" / "webchat:agent:join_conversation"), so the server
  // sends the live events of that chat (webchat:message, ...). Rooms are lost when the socket reconnects, so this runs
  // again when `connected` changes. Closed chats and chats opened from the History panel are skipped
  // (the server would answer FORBIDDEN).
  useEffect(() => {
    if (shownId == null || historyChat || closed || !connected) return;
    joinConversation({ conversationId: shownId, channel: shownChannel });
  }, [shownId, shownChannel, historyChat, closed, connected]);

  // Agent events (services/agentSocket.js):
  //  - agent:state: the server confirms READY / AWAY, so the status bar follows it
  //  - notify "new_chat_assigned": a WhatsApp / Instagram / Messenger chat was assigned to this agent => accept popup
  useEffect(
    () =>
      subscribeAgentEvents({
        onState: (payload) => {
          const state = String(payload?.state ?? payload ?? "").toUpperCase();
          if (state === "READY") setAgentStatus("ready");
          else if (state === "AWAY") setAgentStatus("away");
        },
        onNotify: (payload) => {
          if (payload?.type !== "new_chat_assigned" || payload.conversationId == null) return;
          if (String(payload.conversationId) === String(shownIdRef.current)) return;
          const visitor = payload.visitor;
          const name = typeof visitor === "string" ? visitor : visitor?.name ?? visitor?.handle ?? visitor?.phone;
          dispatch(
            showPopup({
              conversationId: payload.conversationId,
              name,
              channel: channelIdFromValue(payload.channel),
            })
          );
        },
      }),
    [dispatch]
  );

  // Web chat events (services/webchatSocket.js):
  //  - webchat:new_message (all agents of the tenant): remember the latest text; an open chat is marked as read,
  //    any other chat gets an unread counter
  //  - webchat:notify "new_chat_assigned" (only the assigned agent): the accept popup
  //  - webchat:message (only after the room join): the visitor's message shows at once, without waiting for the reload
  // (Reloading the chat list and the open chat is already done by the onAny listener above.)
  useEffect(
    () =>
      subscribeWebchat({
        onNewMessage: (payload) => {
          if (payload?.conversationId == null) return;
          dispatch(setLastText({ conversationId: payload.conversationId, text: payload.text }));
          if (String(payload.conversationId) === String(shownIdRef.current)) {
            // the chat is open, so the new message is read right away
            markConversationRead({ conversationId: payload.conversationId, channel: "chat" });
            return;
          }
          dispatch(addUnread(payload.conversationId));
        },
        onNotify: (payload) => {
          if (payload?.type !== "new_chat_assigned" || payload.conversationId == null) return;
          if (String(payload.conversationId) === String(shownIdRef.current)) return;
          const name = typeof payload.visitor === "string" ? payload.visitor : payload.visitor?.name;
          dispatch(showPopup({ conversationId: payload.conversationId, name, channel: "chat" }));
        },
        onMessage: (payload) => {
          if (payload?.id == null || String(payload.conversationId) !== String(shownIdRef.current)) return;
          // the agent's own messages already show as a pending bubble and arrive with the reload
          if (String(payload.from?.type).toUpperCase() === "AGENT") return;

          const row = {
            id: payload.id,
            sender_type: payload.from?.type ?? "VISITOR",
            body: payload.text ?? "",
            created_at: new Date(payload.at ?? Date.now()).toISOString(),
            status: payload.status,
          };
          // the reload that follows replaces the list with the server rows (same id), so nothing shows twice
          setRawMessages((prev) => (prev.some((m) => String(m.id) === String(row.id)) ? prev : [...prev, row]));
        },
      }),
    [dispatch]
  );

  // A template message whose template is not in the list: fetch it by id (/agent/whatsapp/template/:id)
  useEffect(() => {
    const missing = [
      ...new Set(
        rawMessages.map((m) => m.template_id).filter((tid) => tid != null && !templatesById[String(tid)])
      ),
    ];
    if (missing.length === 0) return undefined;

    let alive = true;
    missing.forEach((tid) => {
      getWhatsappTemplate(tid)
        .then((t) => {
          const [mapped] = mapTemplates([t]);
          if (alive && mapped) setExtraTemplates((prev) => ({ ...prev, [String(tid)]: mapped }));
        })
        .catch(() => {});
    });

    return () => {
      alive = false;
    };
  }, [rawMessages, templatesById]);

  // Load the History panel of the active chat's visitor
  useEffect(() => {
    setHistory([]);
    if (visitorId == null) return undefined;

    const controller = new AbortController();
    getConversationsByVisitor(visitorId, { signal: controller.signal })
      .then((data) => setHistory(mapHistory(data)))
      .catch(() => {});

    return () => controller.abort();
  }, [visitorId]);

  // Fill the agent list, queue list, pause code list and the default upload storage
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    getAgentsWithStatus({ signal })
      .then((data) => setAgents(mapAgents(data)))
      .catch(() => {});
    getAgentQueues({ signal })
      .then((data) => setQueues(mapQueues(data)))
      .catch(() => {});
    getAgentPauseCodes({ signal })
      .then((data) => setPauseCodes(mapPauseCodes(data)))
      .catch(() => {});
    getFileStorageOptions({ signal })
      .then((data) => setStorage(mapStorage(data)))
      .catch(() => {});

    return () => controller.abort();
  }, []);

  const handleSelectChat = (id) => {
    setActiveId(id);
    setHistoryChat(null);
    setMobileView("chat"); // WhatsApp-like: tapping a chat opens it full screen on mobile
  };

  // A History card was clicked: its chat opens in the chat window
  const handleSelectHistory = (item) => {
    setHistoryChat(item);
    setMobileView("chat");
  };

  const addPending = (bubble) => setPending((prev) => [...prev, bubble]);
  const removePending = (id) => setPending((prev) => prev.filter((m) => m.id !== id));

  // Send click (typed text, emoji and all): the text goes through the socket (services/socket.js):
  // "agent:send" for a WhatsApp chat, "webchat:agent:send" for a web chat.
  // Then the same two GET calls run: GET /conversation/:id/messages and GET /agent/inbox?status=OPEN.
  // The messages are loaded again even when the send fails, because the server can store the message
  // with a "failed" status (for example outside the 24-hour WhatsApp window).
  const handleSend = async (payload) => {
    if (!shownChat) return;
    const text = typeof payload === "string" ? payload : payload?.text;
    if (!text?.trim()) return;

    const id = shownChat.id;
    const clean = text.trim();
    const tempId = `tmp-${Date.now()}`;
    const startedAt = Date.now();

    addPending({ id: tempId, side: "out", text: clean, time: nowTime(), pending: true });
    setChatList((prev) => prev.map((c) => (c.id === id ? { ...c, preview: clean } : c)));

    const { ok } = await run(() =>
      sendTextMessage({ conversationId: id, text: clean, channel: channelIdOf(shownChat) })
    );
    const list = await reloadMessages(id); // GET /conversation/:id/messages
    reloadChats(); // GET /agent/inbox?status=OPEN
    removePending(tempId);

    // The server gave no error, but the message is not in the chat either: the event name is probably wrong
    const saved = list?.some(
      (m) =>
        String(m.sender_type).toUpperCase() === "AGENT" &&
        m.body === clean &&
        new Date(m.created_at).getTime() >= startedAt - 120000
    );
    if (ok && list && !saved) {
      toast.error("Message not found in the chat yet. If it does not appear, check SEND_TEXT_EVENTS in services/socket.js.");
    }
  };

  // "Send Template" in the template preview modal
  const handleSendTemplate = async (template) => {
    if (!shownChat || !template) return;
    const id = shownChat.id;
    const { ok } = await run(() => sendTemplate({ conversationId: id, template }));
    if (ok) {
      await reloadMessages(id);
      reloadChats();
    }
  };

  // A file picked from Local Media (or a voice note): it shows in the chat right away ("Uploading..."),
  // then it is uploaded; the backend sends it to the conversation
  const handleSendFile = async (file) => {
    if (!shownChat || !file) return;
    const id = shownChat.id;
    const kind = mediaKindOf(file.type);
    const tempId = `tmp-${Date.now()}`;
    const previewUrl = URL.createObjectURL(file);

    addPending({
      id: tempId,
      side: "out",
      text: file.name,
      time: nowTime(),
      pending: true,
      file: { name: file.name, url: previewUrl, kind, size: "Uploading..." },
    });

    const { ok } = await run(() =>
      uploadAgentMedia(file, { conversationId: id, kind, storageId: storage?.id, folder: storage?.folder })
    );
    if (ok) {
      await reloadMessages(id);
      reloadChats();
    }

    // The temporary bubble is replaced by the server messages (or removed when sending failed)
    removePending(tempId);
    URL.revokeObjectURL(previewUrl);
  };

  // A file picked from Server Media: it is already stored, so it is only sent to the conversation
  const handleSendServerMedia = async (item) => {
    if (!shownChat || !item) return;
    const id = shownChat.id;
    const { ok } = await run(() => sendServerMedia({ conversationId: id, item }));
    if (ok) {
      await reloadMessages(id);
      reloadChats();
    }
  };

  // "Accept" in the new chat popup: the chat is already assigned to this agent, so it is opened:
  // the channel of the chat (when it is one of the agent's channels), Open tab, and the chat becomes the
  // active one as soon as it is in the list
  const handleAcceptWebchat = (conversationId) => {
    const item = popups.find((p) => String(p.conversationId) === String(conversationId));
    dispatch(markAccepted(conversationId));
    dispatch(dismissPopup(conversationId));
    channelPickedRef.current = true;
    const target = item?.channel ?? "chat";
    setChannel(allowedChannels.includes(target) ? target : allowedChannels[0]);
    openChatIdRef.current = conversationId;
    if (tab !== "Open") setTab("Open");
    else reloadChats();
  };

  // Closes the chat on the server, then shows the Closed tab (which reloads the list)
  const handleCloseChat = async () => {
    if (!shownChat) return;
    const { ok } = await run(() => closeConversation(shownChat.id));
    if (ok) setTab("Closed");
  };

  const handleStatusChange = (status) => {
    // TODO(API): call the update-status API here
    console.log("Status changed:", status);
  };

  // "Save" in Chat Options: the menu gives the selected disposition ({ id, name, code }) or null
  const handleSaveOption = async (disposition) => {
    if (!shownChat || !disposition) return;
    const { ok } = await run(() =>
      updateConversationDisposition({
        conversation_id: shownChat.id,
        disposition_id: disposition.id,
        disposition_code: disposition.code,
      })
    );
    if (ok) {
      toast.success("Disposition saved.");
      reloadChats();
    }
  };

  // Transfer modal submit: the modal gives the agent name, the API needs the agent id
  const handleTransfer = async ({ agent, note }) => {
    const target = agents.find((a) => a.name === agent);
    if (!shownChat || !target) return;
    const { ok, data } = await run(() =>
      transferConversation({
        conversation_id: shownChat.id,
        agent_id: target.id,
        note: note?.trim() || undefined,
      })
    );
    if (ok) {
      toast.success(messageOf(data, "Conversation transferred."));
      reloadChats();
    }
  };

  // Resume: the Away timer stops right on click; the API message is shown as a toast.
  // After it, READY is also sent over the socket (agent:set_state), which makes the server assign the oldest
  // waiting chat of this agent's channel (the popup / "notify" event follows).
  // If the request fails, the status goes back to "away".
  const handleResume = async () => {
    setAgentStatus("ready");
    setStatusBusy(true);
    const { ok, data } = await run(() => resumeAgent());
    if (ok) {
      toast.success(messageOf(data, "Agent resumed."));
      setAgentState("READY");
    } else {
      setAgentStatus("away");
    }
    setStatusBusy(false);
  };

  // Pause: the pause code chosen in the status bar is sent; the Away timer starts from 0 right on click.
  // If the request fails, the status goes back to "ready".
  const handlePause = async () => {
    if (!selectedPause) {
      toast.error("Please select a pause code.");
      return;
    }
    setAgentStatus("away");
    setStatusBusy(true);
    const { ok, data } = await run(() =>
      pauseAgent({ pause_code_id: selectedPause.id, pause_code: selectedPause.code })
    );
    if (ok) toast.success(messageOf(data, "Agent paused."));
    else setAgentStatus("ready");
    setStatusBusy(false);
  };

  // Queue Login: POST /agent/queue/login, then the queue list is loaded again (Logged In / Logged Out state)
  const handleQueueLogin = async () => {
    if (!selectedQueue) {
      toast.error("Please select a queue.");
      return;
    }
    setQueueBusy(true);
    const { ok, data } = await run(() => loginQueue({ queue_id: selectedQueue.id }));
    if (ok) {
      toast.success(messageOf(data, "Logged in to queue."));
      await loadQueues();
    }
    setQueueBusy(false);
  };

  // Queue Logout: POST /agent/queue/logout, then the queue list is loaded again
  const handleQueueLogout = async () => {
    if (!selectedQueue) {
      toast.error("Please select a queue.");
      return;
    }
    setQueueBusy(true);
    const { ok, data } = await run(() => logoutQueue({ queue_id: selectedQueue.id }));
    if (ok) {
      toast.success(messageOf(data, "Logged out from queue."));
      await loadQueues();
    }
    setQueueBusy(false);
  };

  // Add Contact modal submit (used by the Header button on xl and by the floating button below xl).
  // Errors are thrown on purpose: the modal shows the message and stays open.
  const handleAddContact = async (form) => {
    await createConversation(toCreatePayload(form));
    toast.success("Contact added successfully.");
    await reloadChats(); // never throws, so it cannot affect the modal
  };

  // Props of the status bar: used by the page heading (tablet / desktop) and by the mobile nav drawer
  const statusBarProps = {
    status: agentStatus,
    busy: statusBusy,
    onResume: handleResume,
    onPause: handlePause,
    pauseCodes,
    pauseCodeId,
    onPauseCodeChange: setPauseCodeId,
    queues,
    queueId,
    onQueueChange: setQueueId,
    queueBusy,
    onQueueLogin: handleQueueLogin,
    onQueueLogout: handleQueueLogout,
  };

  return (
    <div className="h-[100dvh] w-full overflow-hidden bg-[#0A6BFB]">
      {/* mobile: no outer padding/gap; desktop (md+): p-3 gap-3 */}
      <div className="flex h-full w-full md:gap-3 md:p-3">
        {/* Sidebar only on desktop; hidden on mobile */}
        <div className="hidden h-full md:block">
          <Sidebar onOpenMenu={() => setShowNavDrawer(true)} />
        </div>

        {/* Figma: header + main are one card (no blue gap between them) */}
        <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden bg-[#EEF2F8] md:rounded-2xl">
          {/* On mobile the chat and history views have their own top bar, so the page header hides there.
              Below xl "Add Contact" is the floating button in the chat list instead of the header button. */}
          <div className={mobileView === "list" ? "" : "hidden xl:block"}>
            <Header
              {...headerData}
              mobileVariant="agent"
              channel={channel}
              onChannelChange={(id) => {
                channelPickedRef.current = true;
                setChannel(id);
              }}
              unread={{ whatsapp: whatsappUnread, chat: webchatUnread }}
              showAddContact={isXl}
              onAddContact={handleAddContact}
              onOpenMobileNav={() => setShowNavDrawer(true)}
            />
          </div>

          <main className="flex min-h-0 flex-1 flex-col gap-3 md:px-5 md:pb-4 md:pt-3">
            {error && (
              <div
                role="alert"
                className="mx-3 flex shrink-0 items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[13px] font-normal leading-[1.5] text-red-600 md:mx-0"
              >
                <span>{error}</span>
                <button type="button" onClick={() => setError("")} className="font-semibold hover:underline">
                  Dismiss
                </button>
              </div>
            )}

            {/* Heading + status (hidden on phones; shown on tablet list view and on xl) */}
            <div
              className={`${
                mobileView === "list" ? "md:flex" : "md:hidden"
              } hidden shrink-0 flex-wrap items-center justify-between gap-3 xl:flex`}
            >
              <div className="min-w-0">
                {/* Agent name from the profile; the second line is the queue chosen in the status bar */}
                <h1 className="truncate text-[22px] font-semibold leading-tight text-slate-900">
                  {user?.name || "Agent"}
                </h1>
                <p className="text-[13px] text-slate-600">{selectedQueue?.name ?? "No queue selected"}</p>
              </div>

              <AgentStatusBar {...statusBarProps} />
            </div>

            {/* xl+: ChatList 362px | ChatWindow 604px min | History 285px. Below xl: one panel at a time */}
            <div className="grid min-h-0 flex-1 grid-cols-1 grid-rows-[minmax(0,1fr)] gap-2 xl:grid-cols-[362px_minmax(604px,1fr)_285px]">
              <div className={`${mobileView === "list" ? "flex" : "hidden"} ${panelWrap} xl:flex`}>
                <ChatList
                  chats={listChats}
                  activeId={activeChat?.id ?? null}
                  onSelect={handleSelectChat}
                  tab={tab}
                  onTabChange={setTab}
                  onFiltersChange={setFilters}
                  onAddContact={() => setShowAddContact(true)}
                />
              </div>

              {/* key => window remounts when the chat changes (scroll starts at bottom) */}
              <div className={`${mobileView === "chat" ? "flex" : "hidden"} ${panelWrap} xl:flex`}>
                <ChatWindow
                  key={shownId ?? "empty"}
                  chat={shownChat}
                  closed={closed}
                  messages={messages}
                  agentList={agentNames}
                  onSend={handleSend}
                  onSendTemplate={handleSendTemplate}
                  onSendFile={handleSendFile}
                  onSendServerMedia={handleSendServerMedia}
                  onClose={handleCloseChat}
                  onSaveOption={handleSaveOption}
                  onTransfer={handleTransfer}
                  onStatusChange={handleStatusChange}
                  onBack={() => setMobileView("list")}
                  onOpenHistory={() => setMobileView("history")}
                />
              </div>

              <div className={`${mobileView === "history" ? "flex" : "hidden"} ${panelWrap} xl:flex`}>
                <HistoryPanel
                  items={history}
                  activeId={shownId}
                  onSelect={handleSelectHistory}
                  onBack={() => setMobileView("chat")}
                />
              </div>
            </div>
          </main>
        </div>
      </div>

      {/* Popup for chats assigned to this agent (webchat:notify / notify => new_chat_assigned) */}
      <NewChatPopup
        items={popups}
        onAccept={handleAcceptWebchat}
        onDismiss={(id) => dispatch(dismissPopup(id))}
      />

      {/* Call button + dialpad + ongoing call. Below xl it shows only in the chat view (above the message input);
          it is hidden with CSS (not unmounted), so a running call is not lost when the agent goes back to the list. */}
      <CallWidget
        positionClass={`fixed bottom-[84px] right-4 z-30 xl:bottom-[44px] xl:right-[48px] ${
          mobileView === "chat" ? "" : "max-xl:hidden"
        }`}
      />

      <AddContactModal
        open={showAddContact}
        onClose={() => setShowAddContact(false)}
        onSubmit={handleAddContact}
      />

      {/* Nav drawer, rendered above the whole page (portal into document.body) */}
      <MobileNavDrawer
        open={showNavDrawer}
        onClose={() => setShowNavDrawer(false)}
        activeItem="dashboard"
        statusBarProps={statusBarProps}
        onNavigate={(id) => {
          setShowNavDrawer(false);
          const path = routeByMenuId[id];
          if (path) navigate(path);
        }}
      />
    </div>
  );
}