import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import { startManagerQueue } from "../services/managerSocket";
import { resetManagerQueue, selectManagerQueue, setQueueError, setSnapshot } from "../store/managerQueueSlice";

const QUEUE_WAIT_MS = 10000; // how long to wait for the first snapshot before reporting an error

// The list inside a snapshot. The server's example calls it "queues"; the other names are fallbacks.
const itemsOf = (snapshot) => {
  const list = snapshot?.queues ?? snapshot?.data ?? snapshot?.conversations ?? snapshot?.rows ?? [];
  return Array.isArray(list) ? list : [];
};

// Starts the live manager queue stream while the calling page is mounted and returns the latest data:
//  snapshot : the whole payload { ...queueData, reason, at }
//  items    : the list inside it (see itemsOf)
//  loading  : no snapshot yet
//  error    : the server reported an error or no snapshot arrived in time
// Several pages can use it: the stream is opened once (services/managerSocket.js) and all of them read the same
// snapshot from the store.
export default function useManagerQueue() {
  const dispatch = useDispatch();
  const { snapshot, error } = useSelector(selectManagerQueue);
  const [timedOut, setTimedOut] = useState(false);

  const items = useMemo(() => itemsOf(snapshot), [snapshot]);

  useEffect(
    () =>
      startManagerQueue({
        onSnapshot: (data) => {
          console.debug("[manager queue] snapshot", data); // shows the real payload shape while testing
          dispatch(setSnapshot(data));
        },
        onError: (err) => dispatch(setQueueError(err?.message || "Could not load the live queue.")),
        onStop: () => dispatch(resetManagerQueue()),
      }),
    [dispatch]
  );

  // No snapshot in time: report it instead of showing "Loading..." forever
  useEffect(() => {
    if (snapshot) {
      setTimedOut(false);
      return undefined;
    }
    const timer = setTimeout(() => setTimedOut(true), QUEUE_WAIT_MS);
    return () => clearTimeout(timer);
  }, [snapshot]);

  return {
    snapshot,
    items,
    loading: !snapshot && !error && !timedOut,
    error: error || (timedOut && !snapshot ? "Live queue is not responding." : ""),
  };
}