import activeChatsIcon from "../assets/active-chats.svg";
import chatsInQueueIcon from "../assets/chats-in-queue.svg";
import agentReadyIcon from "../assets/agent-ready.svg";
import avgWaitTimeIcon from "../assets/avg-wait-time.svg";
import csatRatingIcon from "../assets/csat-rating.svg";
import idleTimeIcon from "../assets/idle-time.svg";

// avgWaitTime has no suffix: the backend already sends it formatted ("0s", "5m 12s")
const defaultTiles = [
  { key: "activeChats", label: "Active Chats", icon: activeChatsIcon, color: "#2563EB" },
  { key: "chatsInQueue", label: "Chats in Queue", icon: chatsInQueueIcon, color: "#16A34A" },
  { key: "agentReady", label: "Agent Ready", icon: agentReadyIcon, color: "#2563EB" },
  { key: "avgWaitTime", label: "Avg. Wait Time", icon: avgWaitTimeIcon, color: "#EC4899" },
  { key: "csatRating", label: "CSAT Rating", icon: csatRatingIcon, color: "#F59E0B", suffix: "/5" },
  { key: "idleTime", label: "Idle Time", icon: idleTimeIcon, color: "#F43F5E", suffix: "min" },
];

/**
 * Top row of 6 metric cards (Active Chats, Chats in Queue, Agent Ready,
 * Avg. Wait Time, CSAT Rating, Idle Time) with custom SVG icons.
 *
 * Hover: card lifts up, gets a glow in its own accent colour,
 * the icon scales up and the bottom accent strip gets thicker.
 */
export default function DashboardMetricCards({ stats = {}, loading = false }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
      {defaultTiles.map(({ key, label, icon, color, suffix }) => {
        const value = stats[key];
        const hasValue = !loading && value != null && value !== "";

        return (
          <div
            key={key}
            // --tone is the card's accent colour at ~25% opacity, used by the hover glow
            style={{ "--tone": `${color}40` }}
            className="group relative cursor-default overflow-hidden rounded-xl border border-slate-200/70 bg-white p-3.5 pb-4
              transition-all duration-200 ease-out hover:-translate-y-1 hover:shadow-[0_10px_24px_-8px_var(--tone)]"
          >
            <span className="text-[13px] font-normal leading-[18px] tracking-normal text-[#4A5565] md:text-[16px] md:leading-5">
              {label}
            </span>

            <div className="mt-2 flex items-end justify-between gap-2">
              {/* min-w-0 + truncate: long values like "32h 42m 17s" stay inside the card (full value on hover) */}
              <p
                title={hasValue ? `${value}${suffix ? ` ${suffix}` : ""}` : undefined}
                className="min-w-0 truncate text-[26px] font-semibold leading-[28px] tracking-[-0.02em] text-[#181818] sm:text-[30px] sm:leading-[34px] lg:text-[26px] lg:leading-[38.4px]"
              >
                {hasValue ? value : "—"}
                {hasValue && suffix && (
                  <span className="ml-1 text-xs font-medium text-slate-400 md:text-sm">{suffix}</span>
                )}
              </p>
              <img
                src={icon}
                alt={label}
                className="mb-0.5 h-5 w-5 shrink-0 object-contain transition-transform duration-200 group-hover:scale-125"
              />
            </div>

            {/* colored accent strip at the bottom */}
            <span
              className="absolute inset-x-0 bottom-0 h-[3px] transition-all duration-200 group-hover:h-[5px]"
              style={{ backgroundColor: color }}
            />
          </div>
        );
      })}
    </div>
  );
}