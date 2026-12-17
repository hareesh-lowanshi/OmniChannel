import { useRef } from "react";
import { ChevronsUpDown, Search } from "lucide-react";
import { USER_ROLES } from "../utils/users";

const labelClass = "mb-1.5 block text-[12px] text-slate-800";
const fieldClass =
  "h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-[12px] text-slate-800 " +
  "placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20";

const btnBase = "inline-flex h-10 items-center justify-center rounded-lg px-5 text-[12px] font-semibold transition-colors";

/**
 * Filter card: Search, Role, Status, Apply, Import CSV, Export CSV.
 * Nothing is filtered until Apply is clicked (or Enter in the search box).
 *  values   : { search, role, status }   (role: "all" | "agent" | "manager", status: "all" | "active" | "inactive")
 *  onChange(name, value), onApply()
 *  onImport(file) : a .csv file was picked,  onExport() : Export CSV clicked
 *  exportDisabled : true => Export button disabled (e.g. no rows to export)
 */
export default function UsersFilters({ values, onChange, onApply, onImport, onExport, exportDisabled = false }) {
  const fileRef = useRef(null);

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // the same file can be picked again
    if (file) onImport?.(file);
  };

  const select = (id, label, name, options) => (
    <div className="w-full sm:w-[150px]">
      <label htmlFor={id} className={labelClass}>{label}</label>
      <div className="relative">
        <select
          id={id}
          value={values[name]}
          onChange={(e) => onChange(name, e.target.value)}
          className={`${fieldClass} appearance-none pr-8`}
        >
          {options.map(([v, l]) => (
            <option key={v} value={v}>{l}</option>
          ))}
        </select>
        <ChevronsUpDown size={14} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500" />
      </div>
    </div>
  );

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onApply();
      }}
      className="mx-3 flex flex-wrap items-end gap-3 rounded-xl bg-white p-3 shadow-[0_1px_6px_rgba(15,23,42,0.05)] md:mx-0 md:p-4"
    >
      <div className="min-w-[200px] flex-1">
        <label htmlFor="users-search" className={labelClass}>Search</label>
        <div className="relative">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#0A6BFB]" />
          <input
            id="users-search"
            value={values.search}
            onChange={(e) => onChange("search", e.target.value)}
            placeholder="Search username / email"
            className={`${fieldClass} pl-9`}
          />
        </div>
      </div>

      {select("users-role", "Role", "role", [["all", "All Roles"], ...USER_ROLES.map((r) => [r.value, r.label])])}
      {select("users-status", "Status", "status", [["all", "All Status"], ["active", "Active"], ["inactive", "Inactive"]])}

      <button type="submit" className={`${btnBase} bg-[#0A6BFB] text-white hover:bg-blue-700`}>
        Apply
      </button>

      <input ref={fileRef} type="file" accept=".csv,text/csv" className="hidden" onChange={handleFile} />
      <button
        type="button"
        onClick={() => fileRef.current?.click()}
        className={`${btnBase} border border-slate-200 bg-white text-slate-800 hover:bg-slate-50`}
      >
        Import CSV
      </button>
      <button
        type="button"
        onClick={() => onExport?.()}
        disabled={exportDisabled}
        className={`${btnBase} bg-[#00C853] text-white hover:bg-[#00B34A] disabled:opacity-60`}
      >
        Export CSV
      </button>
    </form>
  );
}