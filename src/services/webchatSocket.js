import { getAgentSocket } from "./socket";

// Event names from the backend (registerVisitorHandlers.js + the assignment notice)
export const WEBCHAT_EVENTS = {
  NEW_MESSAGE: "webchat:new_message", // new conversation / visitor message (all agents of the tenant)
  RELOAD: "webchat:conversation:reload", // refresh the inbox (staff rooms)
  MESSAGE: "webchat:message", // chat bubble (only inside the conv:{id} room)
  NOTIFY: "webchat:notify", // sent to the assigned agent: { type: "new_chat_assigned", conversationId, visitor }
};

// Attaches the webchat listeners to the shared agent socket.
// Returns an unsubscribe function (call it in the effect cleanup).
export function subscribeWebchat({ onNewMessage, onReload, onMessage, onNotify } = {}) {
  const socket = getAgentSocket();
  if (!socket) return () => {};

  const attached = [];
  const add = (event, handler) => {
    if (!handler) return;
    socket.on(event, handler);
    attached.push([event, handler]);
  };

  add(WEBCHAT_EVENTS.NEW_MESSAGE, onNewMessage);
  add(WEBCHAT_EVENTS.RELOAD, onReload);
  add(WEBCHAT_EVENTS.MESSAGE, onMessage);
  add(WEBCHAT_EVENTS.NOTIFY, onNotify);

  return () => attached.forEach(([event, handler]) => socket.off(event, handler));
}