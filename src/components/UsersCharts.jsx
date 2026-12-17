import { PieChart, Pie, Cell } from "recharts";
import { channelShort, roleLabel } from "../utils/users";

const FALLBACK_COLORS = ["#8B5CF6", "#06B6D4", "#EC4899", "#F59E0B", "#22C55E", "#0A6BFB"];
const ROLE_COLORS = { agent: "#6366F1", manager: "#22C55E" };
const CHANNEL_COLORS = { WEB: "#0A6BFB", WhatsApp: "#22C55E", Email: "#F59E0B" };

const CHART_SIZE = 150;

// [{ key, name, count, color }] for one field of the users, biggest first
function countBy(users, getKey, getName, colorOf) {
  const counts = new Map();
  users.forEach((u) => {
    const key = getKey(u) || "—";
    counts.set(key, (counts.get(key) ?? 0) + 1);
  });
  return [...counts]
    .map(([key, count]) => ({ key, name: getName(key), count }))
    .sort((a, b) => b.count - a.count)
    .map((item, i) => ({ ...item, color: colorOf(item.key) ?? FALLBACK_COLORS[i % FALLBACK_COLORS.length] }));
}

/* -------- one pie chart panel (used only in this file) -------- */
function PiePanel({ title, data }) {
  const total = data.reduce((sum, d) => sum + d.count, 0);
  const pieData = total > 0 ? data : [{ key: "empty", name: "No data", count: 1, color: "#E5E7EB" }];

  return (
    <div className="min-w-0 rounded-lg bg-slate-50 p-3 md:p-4">
      <h3 className="text-[14px] font-medium leading-[1.5] text-[#101010] md:text-[16px]">{title}</h3>

      <div className="mt-3 flex items-center justify-between gap-4">
        <div className="shrink-0" role="img" aria-label={`${title}: ${total} users`}>
          <PieChart width={CHART_SIZE} height={CHART_SIZE}>
            <Pie
              data={pieData}
              dataKey="count"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={CHART_SIZE / 2 - 2}
              startAngle={90}
              endAngle={-270}
              stroke="none"
              isAnimationActive={false}
            >
              {pieData.map((d) => (
                <Cell key={d.key} fill={d.color} stroke="none" />
              ))}
            </Pie>
          </PieChart>
        </div>

        <ul className="min-w-0 space-y-2 pr-2">
          {total === 0 && <li className="text-[11px] font-normal leading-[1.5] text-[#868C98]">No data</li>}
          {data.map((d) => (
            <li key={d.key} className="flex min-w-0 items-center gap-2 text-[11px] leading-[1.5]">
              <span className="h-3 w-3 shrink-0 rounded-[3px]" style={{ backgroundColor: d.color }} />
              <span className="max-w-full truncate font-normal text-[#4A5565]">{d.name}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/**
 * Two pie charts for the right side of the Users page: users per role and users per channel.
 *  users : the users that match the current filters (all pages, not only the rows on screen)
 */
export default function UsersCharts({ users = [] }) {
  const byRole = countBy(users, (u) => u.role, roleLabel, (k) => ROLE_COLORS[k]);
  const byChannel = countBy(users, (u) => u.channel, channelShort, (k) => CHANNEL_COLORS[k]);

  return (
    <aside className="w-full space-y-3 rounded-xl border border-slate-200/70 bg-white p-3 shadow-[0_1px_6px_rgba(15,23,42,0.04)] lg:w-[340px] lg:shrink-0">
      <PiePanel title="Users" data={byRole} />
      <PiePanel title="Channels" data={byChannel} />
    </aside>
  );
}