import { useCallback, useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import Sidebar from "../../components/Sidebar";
import Header from "../../components/Header";
import MobileNavDrawer from "../../components/MobileNavDrawer";
import DashboardFiltersBar from "../../components/DashboardFiltersBar";
import DashboardMetricCards from "../../components/DashboardMetricCards";
import AgentSystemPanel from "../../components/AgentSystemPanel";
import ActivityFeedPanel from "../../components/ActivityFeedPanel";
import LiveQueuePanel from "../../components/LiveQueuePanel";

import useManagerQueue from "../../hooks/useManagerQueue";
import { getDashboardStats, getAgentStatus, getRecentActivities, getQueueStats } from "../../services/api";
import { refreshManagerQueue } from "../../services/managerSocket";
import { fetchProfile, selectAllowedChannels } from "../../store/profileSlice";
import { getAuth } from "../../utils/auth";
import { CHANNEL_PARAM, CHANNEL_TITLE, SOURCE_CHANNEL, channelIdFromValue } from "../../utils/channels";
import {
  mapStats,
  mapQueueSummary,
  mapAgents,
  mapFeed,
  mapQueueRows,
  countWaiting,
  toISODate,
  filterBySearch,
} from "../../utils/dashboard";

const REFRESH_MS = 30000;
const DEFAULT_RANGE_DAYS = 7;

// Figma text styles for this page's title and subtitle (Archivo)
const TITLE_CLASS = "truncate font-['Archivo'] text-[16px] font-semibold leading-6 tracking-normal text-black md:text-[18px]";
const SUBTITLE_CLASS = "hidden truncate font-['Archivo'] text-[14px] font-normal leading-6 tracking-normal text-[#002150] md:block";

const headerData = {
  title: CHANNEL_TITLE.whatsapp,
  subtitle: "Manage your chats here.",
  user: { initials: "JD", name: "John Doe", email: "john.doe@foentricks.com" },
};

const defaultFrom = () => {
  const d = new Date();
  d.setDate(d.getDate() - DEFAULT_RANGE_DAYS);
  return toISODate(d);
};

export default function WhatsAppChatOverview() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [showNavDrawer, setShowNavDrawer] = useState(false);

  // Channels assigned to this manager (the header dropdown lists only these)
  const allowedChannels = useSelector(selectAllowedChannels);

  // The header dropdown starts on the manager's own channel (from the login user), like in the Agent Workspace
  const [ownChannel] = useState(() => channelIdFromValue(getAuth()?.user?.channel));
  const [channel, setChannel] = useState(ownChannel);

  const [search, setSearch] = useState("");
  const [dateFrom, setDateFrom] = useState(defaultFrom);
  const [dateTo, setDateTo] = useState(() => toISODate(new Date()));

  const [stats, setStats] = useState({});
  const [agents, setAgents] = useState([]);
  const [feed, setFeed] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Live queue snapshot pushed by the server over the socket (kept in the Redux store)
  const queue = useManagerQueue();

  // The profile holds the assigned channels (skipped when it is already loaded)
  useEffect(() => {
    dispatch(fetchProfile());
  }, [dispatch]);

  // The manager APIs answer for the manager's own channel by default (no param);
  // another channel is asked for with the `channel` param
  const channelParam = channel === ownChannel ? undefined : CHANNEL_PARAM[channel];

  // Data sources of the cards:
  //  dashboard-stats      => Active Chats, Agent Ready (live values, no date range)
  //  reports/queue-stats  => Chats in Queue, Avg. Wait Time (uses the date range)
  //  CSAT Rating, Idle Time => no API yet, the cards show "—"
  const load = useCallback(
    async ({ silent = false, signal } = {}) => {
      if (!silent) setLoading(true);

      const results = await Promise.allSettled([
        getDashboardStats({ channel: channelParam, signal }),
        getAgentStatus({ channel: channelParam, signal }),
        getRecentActivities({ channel: channelParam, signal }),
        getQueueStats({ from: dateFrom, to: dateTo, signal }),
      ]);

      if (signal?.aborted) return;

      const [statsRes, agentsRes, feedRes, queueStatsRes] = results;

      if (statsRes.status === "fulfilled") {
        setStats({
          ...mapStats(statsRes.value),
          ...(queueStatsRes.status === "fulfilled" ? mapQueueSummary(queueStatsRes.value) : {}),
        });
      }
      if (agentsRes.status === "fulfilled") setAgents(mapAgents(agentsRes.value));
      if (feedRes.status === "fulfilled") setFeed(mapFeed(feedRes.value));

      const failed = results.find((r) => r.status === "rejected");
      setError(failed ? failed.reason?.message || "Something went wrong." : "");
      setLoading(false);
    },
    [channelParam, dateFrom, dateTo]
  );

  // Loads again (and restarts the 30 second refresh) whenever the channel or the date range changes
  useEffect(() => {
    const controller = new AbortController();
    load({ signal: controller.signal });
    const timer = setInterval(() => load({ silent: true, signal: controller.signal }), REFRESH_MS);

    return () => {
      controller.abort();
      clearInterval(timer);
    };
  }, [load]);

  // A new channel starts from an empty page, so no data of the previous channel stays on screen while loading
  const handleChannelChange = (id) => {
    if (id === channel) return;
    setStats({});
    setAgents([]);
    setFeed([]);
    setChannel(id);
  };

  // The selected channel must be one of the assigned channels. The list arrives after the page opened,
  // so nothing is changed while it is still empty; the manager's own channel is preferred when allowed.
  useEffect(() => {
    if (!allowedChannels?.length || allowedChannels.includes(channel)) return;
    setStats({});
    setAgents([]);
    setFeed([]);
    setChannel(allowedChannels.includes(ownChannel) ? ownChannel : allowedChannels[0]);
  }, [allowedChannels, channel, ownChannel]);

  // Retry reloads the REST data and asks the server for a fresh queue snapshot
  const retry = () => {
    load();
    refreshManagerQueue();
  };

  // The queue snapshot belongs to the manager's own channel (its "source" tells which one),
  // so it is only used while that channel is selected
  const snapshotChannel = SOURCE_CHANNEL[queue.snapshot?.source];
  const queueItems = snapshotChannel && snapshotChannel !== channel ? [] : queue.items;

  // A snapshot has arrived for the selected channel (its `data` may be an empty list = nobody waiting)
  const hasLiveSnapshot =
    Array.isArray(queue.snapshot?.data) && !(snapshotChannel && snapshotChannel !== channel);

  const queueRows = useMemo(() => mapQueueRows(queueItems), [queueItems]);

  // "Chats in Queue" must match the Live Queue table, so the live socket snapshot wins:
  //  1) per-queue counters in the snapshot (waiting_conversations / queued_conversations), if it sends them
  //  2) otherwise the number of waiting customers in the snapshot (the table's rows)
  //  3) only when no snapshot has arrived: the REST value from queue-stats (summary.queued_conversations),
  //     which counts by date range and can include old chats still marked QUEUED in the database
  const cardStats = useMemo(() => {
    const live = countWaiting(queueItems) ?? (hasLiveSnapshot ? queueRows.length : undefined);
    return { ...stats, chatsInQueue: live ?? stats.chatsInQueue };
  }, [stats, queueItems, queueRows, hasLiveSnapshot]);

  // Search filter (client-side) applies only to the Live Queue panel
  const visibleQueue = useMemo(
    () => filterBySearch(queueRows, search, ["customerName", "customerPhone"]),
    [queueRows, search]
  );

  const bannerError = error || queue.error;

  return (
    <div className="h-[100dvh] w-full overflow-hidden bg-[#0A6BFB] font-sans">
      {/* mobile: no outer padding/gap; desktop (md+): p-3 gap-3 */}
      <div className="flex h-full w-full md:gap-3 md:p-3">
        {/* Sidebar is shown on desktop only; hidden on mobile */}
        <div className="hidden h-full md:block">
          <Sidebar />
        </div>

        <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden bg-[#EEF2F8] md:rounded-2xl">
          <Header
            {...headerData}
            title={CHANNEL_TITLE[channel]}
            channel={channel}
            onChannelChange={handleChannelChange}
            unread={{}}
            showAddContact={false}
            showChannelOnMobile
            onOpenMobileNav={() => setShowNavDrawer(true)}
            titleClassName={TITLE_CLASS}
            subtitleClassName={SUBTITLE_CLASS}
          />

          <main className="min-h-0 flex-1 space-y-3 overflow-y-auto p-3 md:p-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <DashboardFiltersBar
              search={search}
              onSearchChange={setSearch}
              dateFrom={dateFrom}
              dateTo={dateTo}
              onDateChange={({ dateFrom: f, dateTo: t }) => {
                setDateFrom(f);
                setDateTo(t);
              }}
            />

            {bannerError && (
              <div
                role="alert"
                className="flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-600"
              >
                <span>{bannerError}</span>
                <button type="button" onClick={retry} className="font-semibold hover:underline">
                  Retry
                </button>
              </div>
            )}

            <DashboardMetricCards stats={cardStats} loading={loading} />

            <div className="flex flex-col gap-3 lg:flex-row lg:items-start">
              <AgentSystemPanel agents={agents} loading={loading} onViewAll={() => navigate("/manager/agents")} />
              <ActivityFeedPanel items={feed} loading={loading} />
            </div>

            <LiveQueuePanel rows={visibleQueue} loading={queue.loading} />
          </main>
        </div>
      </div>

      <MobileNavDrawer open={showNavDrawer} onClose={() => setShowNavDrawer(false)} />
    </div>
  );
}