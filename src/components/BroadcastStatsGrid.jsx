import {
  MessageSquareText,
  Send,
  CheckCheck,
  Eye,
  CircleAlert,
  Hourglass,
} from "lucide-react";

// Tiles of the summary row. A tile with a `rateKey` also shows its percentage next to the value.
// `border` = coloured bottom bar, `icon` = bottom-right icon, `iconColor` = icon colour.
const tiles = [
  {
    key: "total",
    label: "Total",
    icon: MessageSquareText,
    border: "border-b-blue-600",
    iconColor: "text-blue-500",
    hoverShadow: "hover:shadow-blue-200/70",
  },
  {
    key: "sent",
    label: "Sent",
    icon: Send,
    border: "border-b-violet-500",
    iconColor: "text-violet-500",
    hoverShadow: "hover:shadow-violet-200/70",
  },
  {
    key: "delivered",
    label: "Delivered",
    rateKey: "deliveredRate",
    icon: CheckCheck,
    border: "border-b-green-600",
    iconColor: "text-green-600",
    hoverShadow: "hover:shadow-green-200/70",
  },
  {
    key: "read",
    label: "Read",
    rateKey: "readRate",
    icon: Eye,
    border: "border-b-sky-500",
    iconColor: "text-sky-500",
    hoverShadow: "hover:shadow-sky-200/70",
  },
  {
    key: "failed",
    label: "Failed",
    rateKey: "failedRate",
    icon: CircleAlert,
    border: "border-b-red-500",
    iconColor: "text-red-500",
    hoverShadow: "hover:shadow-red-200/70",
  },
  {
    key: "pending",
    label: "Pending",
    icon: Hourglass,
    border: "border-b-amber-500",
    iconColor: "text-amber-500",
    hoverShadow: "hover:shadow-amber-200/70",
  },
];

/**
 * Six summary tiles (Total, Sent, Delivered, Read, Failed, Pending).
 *
 *  stats   : { total, sent, delivered, deliveredRate, read, readRate, failed, failedRate, pending }
 *  loading : true => values show "—"
 */
export default function BroadcastStatsGrid({ stats = {}, loading = false }) {
  return (
    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:gap-4 xl:grid-cols-6">
      {tiles.map(({ key, label, rateKey, icon: Icon, border, iconColor, hoverShadow }) => (
        <div
          key={key}
          className={`group relative min-w-0 cursor-default rounded-xl border-b-[3px] bg-white px-4 pb-3 pt-3.5 shadow-sm
            transition-all duration-200 ease-out hover:-translate-y-1 hover:shadow-lg ${hoverShadow} ${border}`}
        >
          {/* label: 400 / 14px (mobile) -> 16px (md) / lh 150% / #4E657F */}
          <p className="truncate text-[13px] font-normal leading-[1.5] text-[#4E657F] md:text-[14px]">{label}</p>

          <div className="mt-2 flex items-end justify-between gap-2">
            <div className="flex min-w-0 items-baseline gap-1.5">
              {/* value: 500 / 38px (md) -> 30px (mobile) */}
              <p className="text-[20px] font-semibold leading-none text-[#101010] md:text-[26px]">
                {loading ? "—" : stats[key] ?? "—"}
              </p>
              {/* rate: 500 / 12px / #4E657F */}
              {rateKey && (
                <span className="text-[12px] font-medium leading-[1.5] text-[#4E657F]">
                  {loading ? "—" : `${stats[rateKey] ?? 0}%`}
                </span>
              )}
            </div>

            <Icon
              strokeWidth={1.75}
              className={`mb-0.5 h-[18px] w-[18px] shrink-0 transition-transform duration-200 group-hover:scale-125 ${iconColor}`}
            />
          </div>
        </div>
      ))}
    </div>
  );
}