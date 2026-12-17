import { Search } from "lucide-react";

const defaultCategories = ["All", "Customer Service", "Marketing", "Analytics"];

/**
 * Search box + category chips ka white card.
 *
 *  search / onSearchChange(text)
 *  category / onCategoryChange(name)
 *  categories : string[]  (default: All, Customer Service, Marketing, Analytics)
 */
export default function WorkflowFilters({
  search,
  onSearchChange,
  category,
  onCategoryChange,
  categories = defaultCategories,
}) {
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl bg-white p-4 shadow-[0_1px_6px_rgba(15,23,42,0.06)]">
      <div className="flex h-9 w-full max-w-[300px] items-center gap-2 rounded-lg bg-slate-100 px-3 sm:w-[300px]">
        <Search size={14} className="shrink-0 text-slate-400" />
        <input
          value={search}
          onChange={(e) => onSearchChange?.(e.target.value)}
          placeholder="Search workflows..."
          className="min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:text-slate-400"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        {categories.map((c) => {
          const active = c === category;
          return (
            <button
              key={c}
              type="button"
              onClick={() => onCategoryChange?.(c)}
              className={`h-6 rounded-md border px-2.5 text-[11px] font-medium transition ${
                active
                  ? "border-[#0A6BFB] bg-[#0A6BFB] text-white"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              {c}
            </button>
          );
        })}
      </div>
    </div>
  );
}