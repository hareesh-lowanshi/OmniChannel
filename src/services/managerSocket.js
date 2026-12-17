import { connectAgentSocket, getAgentSocket } from "./socket";

// Manager queue events (registerManagerHandlers.js)
const EVENTS = {
  SUBSCRIBE: "manager:queue:subscribe", // { intervalMs }, the server clamps it to 2000-30000 ms (default 5000)
  REFRESH: "manager:queue:refresh", // no payload: one extra snapshot, the interval stays the same
  UNSUBSCRIBE: "manager:queue:unsubscribe", // no payload: stops the periodic snapshots (the socket stays connected)
  SNAPSHOT: "manager:queue:snapshot", // { ...queueData, reason: "subscribe" | "interval" | "refresh", at }
  ERROR: "manager:queue:error", // { message, code }
};

// The server keeps ONE timer per socket (a new subscribe replaces it, an unsubscribe stops it for everybody),
// so the stream is opened for the first user and closed after the last one.
let users = 0;
let closeStream = null;

// Opens the stream on the shared socket and returns a function that closes it.
function openStream(socket, { intervalMs, onSnapshot, onError }) {
  const subscribe = () => socket.emit(EVENTS.SUBSCRIBE, intervalMs ? { intervalMs } : {});

  const attached = [];
  const add = (event, handler) => {
    if (!handler) return;
    socket.on(event, handler);
    attached.push([event, handler]);
  };

  add(EVENTS.SNAPSHOT, onSnapshot);
  add(EVENTS.ERROR, onError);
  // After a reconnect the server has a new socket without the subscription, so subscribe again
  add("connect", subscribe);

  // Not connected yet: the "connect" listener above subscribes as soon as the socket is up
  if (socket.connected) subscribe();

  return () => {
    if (socket.connected) socket.emit(EVENTS.UNSUBSCRIBE);
    attached.forEach(([event, handler]) => socket.off(event, handler));
  };
}

// Starts using the live queue stream and returns a function that stops using it (call it in the effect cleanup).
// The first user opens the stream with its handlers, so every user passes the same ones (useManagerQueue does).
//  intervalMs           : optional, how often the server pushes a snapshot
//  onSnapshot(snapshot) : the first snapshot comes right after subscribing, then one per interval
//  onError(error)       : the server could not build the queue ({ message, code })
//  onStop()             : the last user left and the stream was closed
export function startManagerQueue({ intervalMs = 5000, onSnapshot, onError, onStop } = {}) {
  const socket = connectAgentSocket();
  if (!socket) return () => {};

  if (users === 0) {
    const close = openStream(socket, { intervalMs, onSnapshot, onError });
    closeStream = () => {
      close();
      onStop?.();
    };
  }
  users += 1;

  let stopped = false;
  return () => {
    if (stopped) return;
    stopped = true;
    users -= 1;

    if (users === 0) {
      closeStream?.();
      closeStream = null;
    }
  };
}

// Asks the server for one extra snapshot (the periodic stream keeps its interval).
// Returns false when nothing was sent (socket not connected).
export function refreshManagerQueue() {
  const socket = getAgentSocket();
  if (!socket?.connected) return false;

  socket.emit(EVENTS.REFRESH);
  return true;
}

// Dev only: lets you emit events by hand from the browser console while testing,
// e.g. __managerSocket.emit("manager:queue:refresh")
if (import.meta.env.DEV && typeof window !== "undefined") {
  Object.defineProperty(window, "__managerSocket", {
    get: () => getAgentSocket(),
    configurable: true,
  });
}