import { FileText, Image, Music, Video } from "lucide-react";

const localItems = [
  { id: "photo", label: "Photo", Icon: Image },
  { id: "video", label: "Video", Icon: Video },
  { id: "audio", label: "Audio", Icon: Music },
  { id: "document", label: "Document", Icon: FileText },
];

const serverItems = [
  { id: "server-photo", label: "Server Photo", Icon: Image },
  { id: "server-video", label: "Server Video", Icon: Video },
  { id: "server-audio", label: "Server Audio", Icon: Music },
  { id: "server-document", label: "Server Document", Icon: FileText },
];

// mobile: bold label + taller rows (as in Figma). xl+: same as before
const rowClass =
  "flex w-full items-center gap-3 rounded-lg px-2 py-2.5 text-left text-[13px] font-semibold text-slate-900 hover:bg-slate-50 active:bg-blue-50 " +
  "xl:py-2 xl:font-medium xl:text-slate-800";
const iconWrap =
  "flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-100 text-[#0A6BFB] xl:h-8 xl:w-8";

function Section({ title, items, onSelect }) {
  return (
    <div>
      <p className="mb-1.5 px-2 text-[11px] font-medium text-slate-400">{title}</p>
      <div className="space-y-0.5">
        {items.map(({ id, label, Icon }) => (
          <button key={id} type="button" onClick={() => onSelect?.(id)} className={rowClass}>
            <span className={iconWrap}>
              <Icon size={15} />
            </span>
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}

/**
 * Content of the "Upload Storage" tab: Local Media + Server Media list.
 *
 *  onSelect(id) : called when a row is clicked, id like "photo", "server-video"
 *
 * <UploadStoragePanel onSelect={(id) => console.log(id)} />
 */
export default function UploadStoragePanel({ onSelect }) {
  return (
    <div className="max-h-[min(420px,calc(100dvh_-_260px))] space-y-3 overflow-y-auto pr-0.5 [scrollbar-width:none] xl:max-h-[360px] [&::-webkit-scrollbar]:hidden">
      <Section title="Local Media" items={localItems} onSelect={onSelect} />
      <hr className="border-slate-100" />
      <Section title="Server Media" items={serverItems} onSelect={onSelect} />
    </div>
  );
}