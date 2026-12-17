import { formatDuration } from "../utils/agentApr";

const COLORS = ["#0A6BFB", "#22C55E", "#F59E0B", "#EC4899", "#8B5CF6", "#06B6D4"];

// Splits a duration into the lines shown inside the ring and picks a font size that fits.
//  "1s"           -> one line, big
//  "5m 20s"       -> one line, medium
//  "388h 53m 28s" -> two lines ("388h" / "53m 28s"), smaller
function centerParts(label) {
  const parts = label.split(" ");
  if (parts.length >= 3) {
    return { lines: [parts[0], parts.slice(1).join(" ")], size: "text-[12px] md:text-[14px]" };
  }
  if (label.length <= 4) {
    return { lines: [label], size: "text-[18px] md:text-[22px]" };
  }
  return { lines: [label], size: "text-[14px] md:text-[16px]" };
}

/* -------- donut chart panel (used only in this file) -------- */
function DonutPanel({ title, subtitle, data = [], loading }) {
  const total = data.reduce((sum, d) => sum + d.seconds, 0);
  const R = 40;
  const C = 2 * Math.PI * R;
  let offset = 0;

  const centerLabel = loading ? "—" : formatDuration(total);
  const center = centerParts(centerLabel);

  return (
    <div className="min-w-0 rounded-lg bg-slate-50 p-3 md:p-4">
      {/* Figma: title Inter 500 / 16px / lh 150% / #101010 */}
      <h3 className="text-[14px] font-medium leading-[1.5] text-[#101010] md:text-[15px]">{title}</h3>
      {/* Figma: subtitle Inter 400 / 12px / lh 20px / #4E657F */}
      <p className="text-[12px] font-normal leading-[20px] text-[#4E657F]">{subtitle}</p>

      <div className="mt-3 flex items-center gap-4 md:gap-5">
        <div className="relative h-[96px] w-[96px] shrink-0 md:h-[116px] md:w-[116px]">
          <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
            <circle cx="50" cy="50" r={R} fill="none" stroke="#E5E7EB" strokeWidth="11" />
            {total > 0 &&
              data.map((d, i) => {
                const len = (d.seconds / total) * C;
                const circle = (
                  <circle
                    key={d.name}
                    cx="50"
                    cy="50"
                    r={R}
                    fill="none"
                    stroke={COLORS[i % COLORS.length]}
                    strokeWidth="11"
                    strokeDasharray={`${len} ${C - len}`}
                    strokeDashoffset={-offset}
                  />
                );
                offset += len;
                return circle;
              })}
          </svg>
          {/* Figma: center Inter 600 / 25px / #0A0A0A (smaller + 2 lines for long durations) */}
          <span
            className={`absolute inset-0 flex flex-col items-center justify-center px-4 text-center font-semibold leading-[1.2] text-[#0A0A0A] ${center.size}`}
          >
            {center.lines.map((line) => (
              <span key={line} className="whitespace-nowrap">{line}</span>
            ))}
          </span>
        </div>

        {/* legend (outside the ring): original 11px size */}
        <ul className="min-w-0 flex-1 space-y-2">
          {!loading && data.length === 0 && (
            <li className="text-[12px] font-normal leading-[1.5] text-[#868C98]">No data</li>
          )}
          {data.map((d, i) => (
            <li
              key={d.name}
              className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5 text-[12px] leading-[1.5]"
            >
              <span
                className="h-[5px] w-4 shrink-0 rounded-full"
                style={{ backgroundColor: COLORS[i % COLORS.length] }}
              />
              <span className="max-w-full truncate font-normal text-[#4A5565]">{d.name}</span>
              <span className="whitespace-nowrap font-semibold text-[#0A0A0A]">{formatDuration(d.seconds)}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/**
 * Summary row: 4 stat tiles (2 x 2) on the left, 2 donut charts on the right.
 *
 *  summary : { totalAgents, pauseCount, pauseSeconds, readySeconds,
 *              byAgent: [{ name, seconds }], byPauseCode: [{ name, seconds }] }
 *  loading : true => values "—"
 */
export default function AprSummary({ summary = {}, loading = false }) {
  const tiles = [
    { label: "Total Agents", value: summary.totalAgents },
    { label: "Pause Count", value: summary.pauseCount },
    { label: "Pause Duration", value: summary.pauseSeconds != null ? formatDuration(summary.pauseSeconds) : undefined },
    { label: "Ready Duration", value: summary.readySeconds != null ? formatDuration(summary.readySeconds) : undefined },
  ];

  return (
    <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
      <section className="min-w-0 rounded-xl border border-slate-200/70 bg-white p-2.5 md:p-3">
        <div className="grid grid-cols-2 gap-2.5 md:gap-3">
          {tiles.map((t) => (
            <div key={t.label} className="min-w-0 rounded-lg bg-slate-50 px-3 py-3 md:px-4 md:py-3.5">
              {/* tile label: 400 / 14px (mobile) -> 16px (md) / #4E657F */}
              <p className="truncate text-[13px] font-normal leading-[1.5] text-[#4E657F] md:text-[14px]">
                {t.label}
              </p>
              {/* Figma: tile value 700 / 24px / lh 150% / #101010 */}
              <p className="break-words text-[18px] font-semibold leading-[1.5] text-[#101010] md:text-[20px]">
                {loading ? "—" : t.value ?? "—"}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="min-w-0 rounded-xl border border-slate-200/70 bg-white p-2.5 md:p-3">
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:gap-3">
          <DonutPanel
            title="Agent Pause Duration"
            subtitle="Pause time split by agent"
            data={summary.byAgent}
            loading={loading}
          />
          <DonutPanel
            title="Pause Code Duration"
            subtitle="Pause time split by reason"
            data={summary.byPauseCode}
            loading={loading}
          />
        </div>
      </section>
    </div>
  );
}