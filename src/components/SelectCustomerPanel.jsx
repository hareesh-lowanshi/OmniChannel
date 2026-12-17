import { ChevronDown, ChevronRight, User } from "lucide-react";

/**
 * Right side ka "Select Customer" card.
 *
 *  customers   : string[]  (ya [{id, name}])
 *  selected    : chuna hua customer
 *  onChange(name) : dropdown se chunne par
 *  onSelectFromList(name) : list ke kisi item par click karne par
 *  onBack()    : upar wale ">" button (optional)
 */
export default function SelectCustomerPanel({
  customers = ["Customer Name", "Customer Name", "Customer Name", "Customer Name"],
  selected,
  onChange,
  onSelectFromList,
  onBack,
}) {
  return (
    <aside className="w-full shrink-0 rounded-xl bg-white p-4 shadow-[0_1px_6px_rgba(15,23,42,0.06)] lg:w-[280px]">
      <div className="flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-[13px] font-semibold text-slate-900">
          <User size={14} className="text-slate-500" />
          Select Customer
        </h3>
        <button
          type="button"
          onClick={onBack}
          aria-label="Back"
          className="flex h-6 w-6 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100"
        >
          <ChevronRight size={15} />
        </button>
      </div>

      <label htmlFor="select-customer" className="mb-1.5 mt-4 block text-xs text-slate-500">
        Select Customer
      </label>
      <div className="relative">
        <select
          id="select-customer"
          value={selected ?? ""}
          onChange={(e) => onChange?.(e.target.value)}
          className="h-9 w-full appearance-none rounded-lg border border-slate-200 bg-slate-50 pl-3 pr-8 text-[13px] text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
        >
          <option value="" disabled>Select</option>
          {customers.map((c, i) => (
            <option key={`${c}-${i}`} value={c}>{c}</option>
          ))}
        </select>
        <ChevronDown size={13} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500" />
      </div>

      <div className="mt-3 space-y-1 rounded-lg bg-slate-50 p-2">
        {customers.map((c, i) => (
          <button
            key={`${c}-${i}`}
            type="button"
            onClick={() => onSelectFromList?.(c)}
            className="flex w-full items-center gap-2.5 rounded-md px-2 py-2 text-left text-[13px] text-slate-700 hover:bg-white"
          >
            <User size={13} className="shrink-0 text-slate-400" />
            {c}
          </button>
        ))}
      </div>
    </aside>
  );
}