import { Clock, Hourglass, Phone, PhoneCall, PhoneIncoming, PhoneMissed, PhoneOutgoing } from "lucide-react";
import { formatDuration } from "../utils/callReport";

/**
 * Seven summary cards for the Call Report (same card design as My Calls' CallStats).
 * `stats` is calculated on the FILTERED list, not only the rows on screen.
 */
export default function CallReportStats({ stats }) {
  const items = [
    { label: "Calls", value: stats.total, Icon: Phone, bar: "bg-blue-600", icon: "text-blue-500", color: "#2563EB" },
    { label: "Answered", value: stats.answered, Icon: PhoneCall, bar: "bg-green-500", icon: "text-green-500", color: "#22C55E" },
    { label: "Missed", value: stats.missed, Icon: PhoneMissed, bar: "bg-red-500", icon: "text-red-400", color: "#EF4444" },
    { label: "Inbound", value: stats.inbound, Icon: PhoneIncoming, bar: "bg-sky-500", icon: "text-sky-500", color: "#0EA5E9" },
    { label: "Outbound", value: stats.outbound, Icon: PhoneOutgoing, bar: "bg-violet-500", icon: "text-violet-500", color: "#8B5CF6" },
    { label: "Talk Time", value: formatDuration(stats.talkSec), Icon: Clock, bar: "bg-orange-400", icon: "text-orange-400", color: "#FB923C" },
    { label: "Average", value: formatDuration(stats.avgSec), Icon: Hourglass, bar: "bg-pink-500", icon: "text-pink-400", color: "#EC4899" },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 p-3 md:grid-cols-4 md:gap-4 md:p-0 xl:grid-cols-7">
      {items.map(({ label, value, Icon, bar, icon, color }) => (
        <div
          key={label}
          // --tone is the card's accent colour at ~25% opacity, used by the hover glow
          style={{ "--tone": `${color}40` }}
          className="group relative cursor-default overflow-hidden rounded-xl bg-white px-4 pb-4 pt-3 shadow-[0_1px_6px_rgba(15,23,42,0.06)]
            transition-all duration-200 ease-out hover:-translate-y-1 hover:shadow-[0_10px_24px_-8px_var(--tone)] last:col-span-2 md:last:col-span-1"
        >
          <p className="text-[16px] text-slate-600">{label}</p>
          <div className="mt-2 flex items-end justify-between">
            <p className="text-[24px] font-semibold leading-none text-slate-900 md:text-[26px]">{value}</p>
            <Icon size={18} className={`${icon} transition-transform duration-200 group-hover:scale-125`} aria-hidden="true" />
          </div>
          <span className={`absolute inset-x-0 bottom-0 h-[3px] transition-all duration-200 group-hover:h-[5px] ${bar}`} />
        </div>
      ))}
    </div>
  );
}