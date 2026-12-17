import { io } from "socket.io-client";
import { useEffect, useState } from "react";
import { getAuth } from "../utils/auth";
import VARS from "./vars";

// Port of omini_agent/src/services/socket.js. The socket is a module-level singleton, so every
// component shares one connection (connectAgentSocket() / disconnectAgentSocket() / getAgentSocket()),
// and a tiny pub/sub lets components follow `connected` through the useAgentSocket() hook below.

// Events the server listens to for a TEXT message sent by an agent (registerAgentHandlers.js).
// The key is the channel id of the header ChannelSelect: WhatsApp => "agent:send", Web Chat => "webchat:agent:send".
// Payload: { conversationId, text, clientMsgId }
export const SEND_TEXT_EVENTS = {
  whatsapp: "agent:send",
  chat: "webchat:agent:send",
};

// Events the server listens to for "the agent read the visitor's messages of this chat" (sets read_at).
// Payload: { conversationId }
export const READ_EVENTS = {
  whatsapp: "conversation:read",
  chat: "webchat:conversation:read",
};

// How long the page waits for the server's answer (acknowledgement) before it loads the messages again
const ACK_WAIT_MS = 1500;

let socketInstance = null;
let connected = false;
const listeners = new Set();

function setConnected(value) {
  connected = value;
  listeners.forEach((fn) => fn(value));
}

// Reuses the existing socket (even while it is still connecting), so a quick mount / remount never
// creates a second live connection. Returns null when nobody is logged in.
export function connectAgentSocket() {
  if (socketInstance) return socketInstance;
  if (!getAuth()?.token) return null;

  const socket = io(VARS.SOCKET_URL, {
    ...(VARS.SOCKET_PATH ? { path: VARS.SOCKET_PATH } : {}),
    // A function, so every (re)connect sends the current token
    auth: (cb) => cb({ type: "agent", token: getAuth()?.token }),
    transports: ["websocket"],
  });
  socketInstance = socket;

  socket.on("connect", () => {
    setConnected(true);
    console.info("[socket] connected", socket.id);

    const user = getAuth()?.user;
    if (user) {
      socket.emit("agent:join", {
        userId: user.id,
        tenantId: user.tenant_id,
        role: user.role,
        socket_id: socket.id,
      });
    }
  });

  socket.on("disconnect", (reason) => {
    setConnected(false);
    console.info("[socket] disconnected:", reason);
  });

  socket.on("connect_error", (err) => {
    setConnected(false);
    console.error("[socket] connect_error:", err?.message || err);
  });

  return socket;
}

export function disconnectAgentSocket() {
  if (socketInstance) {
    socketInstance.disconnect();
    socketInstance = null;
  }
  setConnected(false);
}

export function getAgentSocket() {
  return socketInstance;
}

// Sends a text message through the socket. channel = "whatsapp" | "chat" (see SEND_TEXT_EVENTS).
// The server answers with events (webchat:message, webchat:new_message, ...) and reports a failure with
// webchat:message:send_error / message:send:error (shown as a toast by the page), not with an
// acknowledgement, so this resolves after ACK_WAIT_MS when no acknowledgement arrives.
// Rejects when the channel cannot send yet, when the server answers with an error or when the socket is not connected.
export function sendTextMessage({ conversationId, text, channel = "whatsapp" }) {
  return new Promise((resolve, reject) => {
    const event = SEND_TEXT_EVENTS[channel];
    if (!event) {
      reject(new Error("Sending messages is not available for this channel yet."));
      return;
    }

    const socket = socketInstance;
    if (!socket?.connected) {
      reject(new Error("Live connection is not ready yet. Please try again in a moment."));
      return;
    }

    let done = false;
    const finish = (fn, value) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      fn(value);
    };
    const timer = setTimeout(() => finish(resolve, null), ACK_WAIT_MS);

    const payload = {
      conversationId,
      text,
      clientMsgId: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    };

    console.info("[socket] →", event, payload);
    socket.emit(event, payload, (res) => {
      console.info("[socket] ← ack", res);
      if (res && (res.ok === false || res.success === false || res.error)) {
        finish(reject, new Error(res.message || res.error || "Message could not be sent."));
      } else {
        finish(resolve, res);
      }
    });
  });
}

// Tells the server that the agent read the visitor's messages of a chat (channel = "whatsapp" | "chat").
// Returns false when nothing was sent (unknown channel, socket not connected).
export function markConversationRead({ conversationId, channel = "whatsapp" }) {
  const event = READ_EVENTS[channel];
  const socket = socketInstance;
  if (!event || conversationId == null || !socket?.connected) return false;

  console.debug("[socket] →", event, { conversationId });
  socket.emit(event, { conversationId });
  return true;
}

/**
 * React hook form: `const { socket, connected, connect, disconnect } = useAgentSocket();`
 * `connected` re-renders the calling component whenever the shared socket's connection state changes.
 */
export function useAgentSocket() {
  const [isConnected, setIsConnected] = useState(connected);

  useEffect(() => {
    setIsConnected(connected);
    listeners.add(setIsConnected);
    return () => listeners.delete(setIsConnected);
  }, []);

  return {
    socket: socketInstance,
    connected: isConnected,
    connect: connectAgentSocket,
    disconnect: disconnectAgentSocket,
  };
}