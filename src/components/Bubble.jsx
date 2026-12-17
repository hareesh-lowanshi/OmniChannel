import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Check, CheckCheck, Clock, Download, FileText, X } from "lucide-react";

/* ---------------- text: links + WhatsApp formatting ---------------- */

// 1 = link, 2 = *bold*, 3 = _italic_, 4 = ~strike~ (a marker only counts at a word edge, like WhatsApp)
const TOKEN =
  /(https?:\/\/[^\s<]+|www\.[^\s<]+)|(?<!\w)\*([^*\n]+)\*(?!\w)|(?<!\w)_([^_\n]+)_(?!\w)|(?<!\w)~([^~\n]+)~(?!\w)/g;

// Punctuation at the end of a link is not part of it: "see https://a.com." => link + "."
function splitUrlTail(url) {
  const tail = url.match(/[).,!?;:]+$/)?.[0] ?? "";
  return [tail ? url.slice(0, -tail.length) : url, tail];
}

function renderText(text) {
  const nodes = [];
  let last = 0;
  let key = 0;

  for (const m of text.matchAll(TOKEN)) {
    if (m.index > last) nodes.push(text.slice(last, m.index));

    if (m[1]) {
      const [url, tail] = splitUrlTail(m[1]);
      nodes.push(
        <a
          key={key++}
          href={url.startsWith("http") ? url : `https://${url}`}
          target="_blank"
          rel="noreferrer"
          className="break-all text-[#027EB5] underline"
        >
          {url}
        </a>
      );
      if (tail) nodes.push(tail);
    } else if (m[2]) {
      nodes.push(<strong key={key++}>{m[2]}</strong>);
    } else if (m[3]) {
      nodes.push(<em key={key++}>{m[3]}</em>);
    } else {
      nodes.push(<s key={key++}>{m[4]}</s>);
    }
    last = m.index + m[0].length;
  }

  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

/* ---------------- ticks ---------------- */

// pending => clock (still being sent / uploaded); failed => red; read => blue; delivered => 2 grey; sent => 1 grey
function Ticks({ status, pending }) {
  if (pending) return <Clock size={12} className="shrink-0 text-slate-400" />;
  if (status === "failed") return <CheckCheck size={14} className="shrink-0 text-red-500" />;
  if (status === "read") return <CheckCheck size={14} className="shrink-0 text-sky-500" />;
  if (status === "delivered") return <CheckCheck size={14} className="shrink-0 text-slate-400" />;
  return <Check size={14} className="shrink-0 text-slate-400" />;
}

/* ---------------- fullscreen image viewer ---------------- */

function Lightbox({ url, name, onClose }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return createPortal(
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/80 p-4"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close"
        className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
      >
        <X size={20} />
      </button>
      <img src={url} alt={name} className="max-h-full max-w-full rounded-lg object-contain" />
    </div>,
    document.body
  );
}

/**
 * Ek chat bubble.
 *  m.side    = "out" (agent / bot, right, green) | "in" (customer, left, white) | "system" (centered text)
 *  m.text    = message text (links and *bold* _italic_ ~strike~ work; new lines are kept).
 *              For a file it is the caption (shown only when it differs from the file name)
 *  m.file    = { name, url, kind, size } => image / video / audio / sticker are shown inline,
 *              everything else is a document card (a click downloads / opens it)
 *  m.time    = "17:47"
 *  m.status  = "sent" | "delivered" | "read" | "failed" => the ticks
 *  m.pending = true => clock icon (still being sent / uploaded)
 */
export default function Bubble({ m }) {
  const [viewer, setViewer] = useState(false);

  // System notices (e.g. auto-dispose) are plain centered text, not a bubble
  if (m.side === "system") {
    return <p className="self-center px-3 py-1 text-center text-xs text-slate-500">{m.text}</p>;
  }

  const out = m.side === "out";
  const base = `max-w-[75%] rounded-lg shadow-[0_1px_1px_rgba(0,0,0,0.08)] ${
    out ? "self-end bg-[#DCF8C6]" : "self-start bg-white"
  }`;

  const meta = (
    <span className="flex shrink-0 items-center gap-1 text-[10px] text-slate-400">
      {m.time} {out && <Ticks status={m.status} pending={m.pending} />}
    </span>
  );

  if (m.file) {
    const { name, url, kind, size } = m.file;
    const caption = m.text && m.text !== name ? m.text : "";

    // Sticker: big image without a bubble
    if (kind === "sticker" && url) {
      return (
        <div className={`${out ? "self-end" : "self-start"} flex flex-col items-end`}>
          <img src={url} alt={name} loading="lazy" className="h-32 w-32 object-contain" />
          {meta}
        </div>
      );
    }

    return (
      <div className={`${base} w-[250px] p-1.5`}>
        {kind === "image" && url ? (
          <>
            <button type="button" onClick={() => setViewer(true)} className="block w-full">
              <img src={url} alt={name} loading="lazy" className="max-h-[220px] w-full rounded-md object-cover" />
            </button>
            {viewer && <Lightbox url={url} name={name} onClose={() => setViewer(false)} />}
          </>
        ) : kind === "video" && url ? (
          <video src={url} controls preload="metadata" className="max-h-[220px] w-full rounded-md" />
        ) : kind === "audio" && url ? (
          <audio src={url} controls className="w-full" />
        ) : (
          <a
            href={url || undefined}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2.5 rounded-md bg-[#c6e3ab] px-3 py-2.5"
          >
            <FileText size={18} className="shrink-0 text-green-700" />
            <span className="min-w-0 flex-1 truncate text-sm text-slate-800">{name}</span>
            <Download size={16} className="shrink-0 text-slate-600" />
          </a>
        )}

        {caption && (
          <p className="mt-1 whitespace-pre-wrap break-words px-1 text-sm text-slate-800">{renderText(caption)}</p>
        )}

        <div className="mt-1 flex items-center justify-between px-1 text-[10px] text-slate-500">
          <span>{size}</span>
          {meta}
        </div>
      </div>
    );
  }

  return (
    <div className={`${base} flex items-end gap-3 px-3 py-1.5`}>
      <span className="whitespace-pre-wrap break-words text-sm text-slate-800">{renderText(m.text)}</span>
      <span className="pb-0.5">{meta}</span>
    </div>
  );
}