import { useRef, useState } from "react";
import { useSelector } from "react-redux";
import toast from "react-hot-toast";
import { LayoutGrid, Mic, Send, Smile, Trash2 } from "lucide-react";
import AttachmentPanel from "./AttachmentPanel";
import EmojiPicker from "./EmojiPicker";
import ServerMediaModal from "./ServerMediaModal";
import TemplatePreviewModal from "./TemplatePreviewModal";
import { useVoiceRecorder } from "../hooks/useVoiceRecorder";
import { selectTemplates } from "../store/templatesSlice";
import { ATTACH_KINDS, FILE_ACCEPT } from "../utils/agentWorkspace";

// 75 seconds => "1:15"
const formatClock = (total) => `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;

/**
 * Bottom input bar: grid icon, text box, emoji, and Mic/Send button.
 *
 *  onSend(text)                : called on Enter or when the Send button is clicked
 *  onSendTemplate(template)    : "Send Template" of the template preview modal
 *  onSendFile(file)            : a file (Local Media pick or a recorded voice note) is ready to be sent
 *  onSendServerMedia(item)     : a file was picked from Server Media
 *  disabled                    : true => closed chat, typing/attachments/send are all disabled
 */
export default function MessageInput({
  onSend,
  onSendTemplate,
  onSendFile,
  onSendServerMedia,
  disabled = false,
}) {
  const [text, setText] = useState("");
  const [showAttach, setShowAttach] = useState(false);
  const [showEmoji, setShowEmoji] = useState(false);
  const [previewTemplate, setPreviewTemplate] = useState(null);
  const [serverKind, setServerKind] = useState(null); // "image" | "video" | "audio" | "document" | null
  const attachBtnRef = useRef(null);
  const emojiBtnRef = useRef(null);
  const fileInputRef = useRef(null);
  const textInputRef = useRef(null);
  const templates = useSelector(selectTemplates);
  const recorder = useVoiceRecorder({ onError: (message) => toast.error(message) });

  const submit = () => {
    if (disabled) return;
    const t = text.trim();
    if (!t) return;
    onSend?.(t);
    setText("");
  };

  // Inserts the emoji at the cursor position of the text box
  const insertEmoji = (emoji) => {
    const el = textInputRef.current;
    const start = el?.selectionStart ?? text.length;
    const end = el?.selectionEnd ?? text.length;
    setText(text.slice(0, start) + emoji + text.slice(end));

    requestAnimationFrame(() => {
      const pos = start + emoji.length;
      el?.focus();
      el?.setSelectionRange(pos, pos);
    });
  };

  // Stops the recording and sends the voice note like any other file
  const sendVoice = async () => {
    const file = await recorder.stop();
    if (file) onSendFile?.(file);
  };

  // The Templates tab gives the selected label; the preview needs the whole template
  const openTemplatePreview = (label) => {
    const template = templates.find((t) => t.label === label);
    if (!template) return;
    setShowAttach(false);
    setPreviewTemplate(template);
  };

  // Rows of the "Upload Storage" tab: "photo" | "video" | "audio" | "document" open the file picker,
  // "server-photo" ... open the server media picker. The file input lives here (not in the panel),
  // because the panel closes right after a row is clicked.
  const handleAttachSelect = (id) => {
    const isServer = id.startsWith("server-");
    const kind = ATTACH_KINDS[isServer ? id.slice(7) : id];
    if (!kind) return;

    if (isServer) {
      setServerKind(kind);
      return;
    }

    const input = fileInputRef.current;
    if (!input) return;
    input.accept = FILE_ACCEPT[kind];
    input.value = "";
    input.click();
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) onSendFile?.(file);
    e.target.value = "";
  };

  return (
    <div
      className={`relative flex h-[68px] shrink-0 items-center gap-2 bg-white px-3 xl:h-[75px] xl:gap-3 xl:px-4 ${
        disabled ? "opacity-60" : ""
      }`}
    >
      <button
        ref={attachBtnRef}
        type="button"
        disabled={disabled}
        onClick={() => setShowAttach((v) => !v)}
        aria-label="Attachments"
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0A6BFB] text-white disabled:cursor-not-allowed"
      >
        <LayoutGrid size={18} />
      </button>

      {/* Visually hidden (not display:none), so every browser lets the code open the file picker */}
      <input
        ref={fileInputRef}
        type="file"
        onChange={handleFileChange}
        tabIndex={-1}
        aria-hidden="true"
        className="sr-only"
      />

      {!disabled && (
        <AttachmentPanel
          open={showAttach}
          anchorRef={attachBtnRef}
          onClose={() => setShowAttach(false)}
          onSelectFile={handleAttachSelect}
          onPreviewTemplate={openTemplatePreview}
        />
      )}

      <ServerMediaModal
        open={Boolean(serverKind)}
        kind={serverKind}
        onClose={() => setServerKind(null)}
        onPick={(item) => {
          setServerKind(null);
          onSendServerMedia?.(item);
        }}
      />

      <TemplatePreviewModal
        open={Boolean(previewTemplate)}
        template={previewTemplate}
        onClose={() => setPreviewTemplate(null)}
        onSend={onSendTemplate}
      />

      {recorder.recording ? (
        <>
          {/* Recording: trash (cancel) | red dot + timer | send */}
          <button
            type="button"
            onClick={recorder.cancel}
            aria-label="Cancel recording"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-red-500 hover:bg-red-50"
          >
            <Trash2 size={18} />
          </button>

          <div className="flex h-11 min-w-0 flex-1 items-center gap-3 rounded-full border border-slate-200 bg-white px-4 xl:bg-slate-50">
            <span className="h-2.5 w-2.5 shrink-0 animate-pulse rounded-full bg-red-500" />
            <span className="text-[13px] tabular-nums text-slate-700">{formatClock(recorder.seconds)}</span>
            <span className="truncate text-[12px] text-slate-400">Recording...</span>
          </div>

          <button
            type="button"
            onClick={sendVoice}
            aria-label="Send voice message"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0A6BFB] text-white hover:bg-blue-700"
          >
            <Send size={17} />
          </button>
        </>
      ) : (
        <>
          <div className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-full border border-slate-200 bg-white px-4 xl:bg-slate-50">
            <input
              ref={textInputRef}
              value={text}
              disabled={disabled}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && submit()}
              placeholder={disabled ? "This chat is closed" : "Type Message..."}
              className="min-w-0 flex-1 bg-transparent text-[13px] outline-none placeholder:text-slate-400 disabled:cursor-not-allowed"
            />
            <button
              ref={emojiBtnRef}
              type="button"
              disabled={disabled}
              onClick={() => setShowEmoji((v) => !v)}
              aria-label="Emoji"
              className="shrink-0 text-slate-500 hover:text-slate-700 disabled:cursor-not-allowed"
            >
              <Smile size={18} />
            </button>
          </div>

          {/* When text is typed, the Send button replaces the mic */}
          {text.trim() && !disabled ? (
            <button
              type="button"
              onClick={submit}
              aria-label="Send message"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0A6BFB] text-white hover:bg-blue-700"
            >
              <Send size={17} />
            </button>
          ) : (
            <button
              type="button"
              disabled={disabled}
              onClick={recorder.start}
              aria-label="Record voice message"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 disabled:cursor-not-allowed"
            >
              <Mic size={18} />
            </button>
          )}
        </>
      )}

      <EmojiPicker
        open={showEmoji && !disabled}
        anchorRef={emojiBtnRef}
        onClose={() => setShowEmoji(false)}
        onPick={insertEmoji}
      />
    </div>
  );
}