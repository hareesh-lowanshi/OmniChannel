/**
 * Left panel: list of channels.
 *
 *  channels   : [{ id, name, subtitle, icon: { normal, active }, active }]
 *  selectedId : id of the selected channel
 *  onSelect(id)
 */
export default function ChannelList({ channels, selectedId, onSelect }) {
  return (
    <aside
      className="flex w-full shrink-0 flex-col gap-1 rounded-[12.75px] border border-slate-200/70 bg-white p-3
                 lg:h-[496px] lg:w-[348px] lg:overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {channels.map((c) => {
        const selected = c.id === selectedId;
        return (
          <button
            key={c.id}
            type="button"
            onClick={() => onSelect?.(c.id)}
            aria-pressed={selected}
            className={`flex w-full shrink-0 items-center gap-3 rounded-lg border px-3 py-2.5 text-left transition ${
              selected ? "border-blue-100 bg-blue-50" : "border-transparent hover:bg-slate-50"
            }`}
          >
            {/* icon: 36x36 — when selected: blue circle + white icon */}
            <img
              src={selected ? c.icon.active : c.icon.normal}
              alt=""
              width={36}
              height={36}
              className="h-9 w-9 shrink-0 rounded-full"
            />
            <span className="min-w-0 flex-1">
              {/* name: 600 / 14px / lh 20px / #0A0A0A (selected: blue) */}
              <span
                className={`block truncate text-[14px] font-semibold leading-5 ${
                  selected ? "text-[#0A6BFB]" : "text-[#0A0A0A]"
                }`}
              >
                {c.name}
              </span>
              {/* subtitle: 400 / 13px / lh 20px / #4A5565 */}
              <span className="block truncate text-[13px] font-normal leading-5 text-[#4A5565]">
                {c.subtitle}
              </span>
            </span>
            {/* status dot: green = active, grey = inactive */}
            <span
              className={`h-2 w-2 shrink-0 rounded-full ${c.active ? "bg-green-500" : "bg-slate-300"}`}
              aria-label={c.active ? "Active" : "Inactive"}
            />
          </button>
        );
      })}
    </aside>
  );
}