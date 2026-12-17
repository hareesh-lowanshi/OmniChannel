import { useEffect, useRef, useState } from "react";
import { Check, ChevronLeft, ChevronRight, SlidersHorizontal } from "lucide-react";

const pagerBtn =
  "flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 " +
  "hover:bg-slate-50 disabled:cursor-not-allowed disabled:text-slate-300 disabled:hover:bg-white";

/**
 * "Filter" button (opens the Rows per page list) + "1 - 10 of 24" + previous / next buttons.
 *  page, pageSize, total        : current state (page starts at 1; total = rows after the filters)
 *  pageSizes                    : options of the Rows per page list
 *  onPageChange(page), onPageSizeChange(size)
 */
export default function TablePager({ page, pageSize, total, pageSizes = [5, 10, 15, 20], onPageChange, onPageSizeChange }) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  // close the Rows per page list on outside click / Escape
  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => {
      if (!menuRef.current?.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const pages = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  return (
    <div className="flex items-center gap-3 text-xs text-slate-500">
      <div className="relative" ref={menuRef}>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-haspopup="listbox"
          aria-expanded={open}
          className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-[13px] font-medium text-slate-800 hover:bg-slate-50"
        >
          <SlidersHorizontal size={15} /> Filter
        </button>

        {open && (
          <div
            role="listbox"
            aria-label="Rows per page"
            className="absolute right-0 top-12 z-20 w-[200px] rounded-xl border border-slate-100 bg-white p-3 shadow-[0_8px_24px_rgba(15,23,42,0.14)]"
          >
            <p className="px-2 pb-1 text-[12px] font-semibold text-slate-400">Rows per page</p>
            {pageSizes.map((n) => {
              const on = n === pageSize;
              return (
                <button
                  key={n}
                  type="button"
                  role="option"
                  aria-selected={on}
                  onClick={() => {
                    onPageSizeChange(n);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-md px-2 py-2 text-left text-[14px] hover:bg-slate-50 ${
                    on ? "font-semibold text-[#0A6BFB]" : "text-slate-700"
                  }`}
                >
                  {n}
                  {on && <Check size={15} />}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <span className="whitespace-nowrap">{from} - {to} of {total}</span>
      <div className="flex gap-2">
        <button type="button" onClick={() => onPageChange(page - 1)} disabled={page <= 1} aria-label="Previous page" className={pagerBtn}>
          <ChevronLeft size={18} />
        </button>
        <button type="button" onClick={() => onPageChange(page + 1)} disabled={page >= pages} aria-label="Next page" className={pagerBtn}>
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
}