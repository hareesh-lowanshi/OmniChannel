import { getAgentSocket } from "./socket";

// Agent Socket doc (registerAgentHandlers.js). Where each event lives in the app:
//
//  Frontend => server
//    agent:set_state                                  setAgentState()          (this file)
//    agent:join_conversation                          joinConversation()       (this file, channel "whatsapp")
//    webchat:agent:join_conversation                  joinConversation()       (this file, channel "chat")
//    conversation:read / webchat:conversation:read    markConversationRead()   (services/socket.js)
//    agent:send / webchat:agent:send                  sendTextMessage()        (services/socket.js)
//    disconnect                                       automatic (the server marks the agent OFFLINE with the last socket)
//
//  Server => frontend
//    agent:state                                      subscribeAgentEvents({ onState })
//    notify ("new_chat_assigned" of WhatsApp / Instagram / Messenger)   subscribeAgentEvents({ onNotify })
//    webchat:notify, webchat:new_message, webchat:message               subscribeWebchat() (services/webchatSocket.js)
//    everything else (...:joined_conversation, ...:read_done, conversation:assigned, conversation:reload, chat:message,
//    new:message, ...:status_update, ...:error): the onAny listener of AgentWorkspace reloads the open chat / chat list
//    and shows the error toasts

// States the server accepts for agent:set_state
export const AGENT_STATES = ["READY", "AWAY"];

// Join events by channel id of the header ChannelSelect
export const JOIN_EVENTS = {
  whatsapp: "agent:join_conversation",
  chat: "webchat:agent:join_conversation",
};

// Changes the availability of the agent. READY also makes the server assign the oldest waiting chat
// of the agent's channel (and answers with "agent:state"). Returns false when nothing was sent.
export function setAgentState(state) {
  const value = String(state ?? "").toUpperCase();
  const socket = getAgentSocket();
  if (!AGENT_STATES.includes(value) || !socket?.connected) return false;

  console.debug("[socket] →", "agent:set_state", { state: value });
  socket.emit("agent:set_state", { state: value });
  return true;
}

// Puts the agent into the room of a chat, so the server sends the live events of that chat
// (webchat:message, chat:message, ...). channel = "whatsapp" | "chat". The server answers with
// "...joined_conversation" or "...join_conversation:error" (FORBIDDEN / JOIN_FAILED).
// Returns false when nothing was sent (unknown channel, socket not connected).
export function joinConversation({ conversationId, channel = "whatsapp" }) {
  const event = JOIN_EVENTS[channel];
  const id = Number(conversationId);
  const socket = getAgentSocket();
  if (!event || !Number.isFinite(id) || !socket?.connected) return false;

  console.debug("[socket] →", event, { conversationId: id });
  socket.emit(event, { conversationId: id });
  return true;
}

// Listeners of the agent events. Returns an unsubscribe function (call it in the effect cleanup).
//  onState(payload)  : "agent:state", the server confirms the agent's state
//  onNotify(payload) : "notify", a WhatsApp / Instagram / Messenger chat was assigned to this agent
//                      { type: "new_chat_assigned", conversationId, visitor: { name, phone, email }, channel }
export function subscribeAgentEvents({ onState, onNotify } = {}) {
  const socket = getAgentSocket();
  if (!socket) return () => {};

  const attached = [];
  const add = (event, handler) => {
    if (!handler) return;
    socket.on(event, handler);
    attached.push([event, handler]);
  };

  add("agent:state", onState);
  add("notify", onNotify);

  return () => attached.forEach(([event, handler]) => socket.off(event, handler));
}

// Dev only: lets you emit events by hand from the browser console while testing,
// e.g. __agentSocket.emit("agent:set_state", { state: "AWAY" })
if (import.meta.env.DEV && typeof window !== "undefined") {
  Object.defineProperty(window, "__agentSocket", {
    get: () => getAgentSocket(),
    configurable: true,
  });
}