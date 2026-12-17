/**
 * Left card: the list of storage providers. The selected one is highlighted
 * with a light blue background (no border), like the selected row of the templates table.
 *
 *  providers  : rows from mapFileStorageConfigs()
 *  selectedId / onSelect(id)   (selectedId null => nothing is highlighted, e.g. while a new storage is being created)
 *  loading
 */
export default function StorageProviderList({ providers, selectedId, onSelect, loading }) {
  return (
    <section className="w-full shrink-0 rounded-xl border border-slate-200/70 bg-white p-3.5 lg:w-[300px]">
      <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
        <div>
          <h3 className="text-[13px] font-semibold text-slate-900">Storage Providers</h3>
          <p className="text-[10px] text-slate-500">Select provider to edit</p>
        </div>
        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-50 px-1.5 text-[10px] font-semibold text-blue-600">
          {providers.length}
        </span>
      </div>

      <div className="mt-2">
        {loading && <p className="py-6 text-center text-xs text-slate-400">Loading...</p>}

        {!loading && providers.length === 0 && (
          <p className="py-6 text-center text-xs text-slate-400">No providers found</p>
        )}

        {!loading &&
          providers.map((item) => {
            const selected = item.id === selectedId;
            return (
              <div
                key={item.id}
                onClick={() => onSelect?.(item.id)}
                className={`cursor-pointer rounded-lg border-b border-slate-50 px-3 py-3 transition last:border-b-0 ${
                  selected ? "bg-blue-50/70" : "hover:bg-slate-50"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="truncate text-[12px] font-semibold text-slate-900">{item.name}</span>
                  <span className="shrink-0 text-[10px] font-medium uppercase text-slate-500">{item.type}</span>
                </div>

                <p className="mt-1 text-[11px] text-slate-500">{item.foldersCount} Folders</p>
                <p className="truncate text-[10px] text-slate-400">{item.foldersList}</p>

                <div className="mt-2 flex flex-wrap gap-1.5">
                  {item.isDefault && (
                    <span className="rounded bg-emerald-100 px-2 py-0.5 text-[9px] font-semibold uppercase text-emerald-700">
                      Default
                    </span>
                  )}
                  {item.active ? (
  <span className="rounded bg-blue-100 px-2 py-0.5 text-[9px] font-semibold uppercase text-blue-700">
    Active
  </span>
) : (
  <span className="rounded bg-slate-100 px-2 py-0.5 text-[9px] font-semibold uppercase text-slate-500">
    Inactive
  </span>
)}
                </div>
              </div>
            );
          })}
      </div>
    </section>
  );
}