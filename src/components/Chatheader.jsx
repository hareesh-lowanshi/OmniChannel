import { useState } from "react";
import { ArrowLeft, MoreVertical } from "lucide-react";
import ChatOptionsMenu from "./ChatOptionsMenu";
// TODO: when StatusDropdown.jsx is ready, uncomment this import
// import StatusDropdown from "./StatusDropdown";

/**
 *  onBack        : mobile back arrow (returns to the chat list)
 *  onOpenHistory : mobile tap on the name area (opens the History panel)
 *  onStatusChange: will be used by StatusDropdown later
 */
export default function ChatHeader({ contact, closed, agentList, onClose, onMenu, onSaveOption, onTransfer, onStatusChange, onBack, onOpenHistory }) {
  const [showOptions, setShowOptions] = useState(false);

  return (
    <>
      <div className="flex h-14 shrink-0 items-center gap-1 border-b border-slate-100 bg-white px-2 xl:h-[75px] xl:justify-between xl:gap-3 xl:px-4">
        {/* mobile only: back arrow */}
        <div className="shrink-0 xl:hidden">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to chats"
            className="flex h-10 w-10 items-center justify-center rounded-full text-slate-900 active:bg-slate-100"
          >
            <ArrowLeft size={24} strokeWidth={2.2} />
          </button>
        </div>

        {/* mobile: tap opens History. desktop: plain (not clickable) */}
        <button
          type="button"
          onClick={onOpenHistory}
          className="flex min-w-0 flex-1 items-center gap-2.5 text-left xl:pointer-events-none xl:flex-none xl:gap-3"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-xs font-semibold text-emerald-600 xl:h-12 xl:w-12 xl:text-sm">
            {contact.initials}
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="truncate text-sm font-semibold text-slate-900">{contact.name}</h3>
              <span className="hidden rounded bg-blue-100 px-1.5 py-0.5 text-[10px] font-medium text-blue-700 xl:inline">
                {contact.tag}
              </span>
            </div>
            <p className="mt-0.5 truncate text-[11px] text-slate-500 xl:hidden">tap here for contact info</p>
            <p className="mt-0.5 hidden truncate text-[11px] text-slate-500 xl:block">
              {contact.phone}
              <span className="mx-1.5">•</span>
              {contact.channel}
              <span className="mx-1.5">•</span>
              {contact.queue}
            </p>
          </div>
        </button>

        <div className="flex shrink-0 items-center gap-1 xl:gap-3">
          {closed ? (
            // Closed tab => "Closed Chat" badge only (as in Figma)
            <span className="rounded-full border border-red-200 bg-red-50 px-3 py-1 text-[10px] font-medium text-red-500">
              Closed Chat
            </span>
          ) : (
            // Open / Follow Up tabs => Close Chat + 3-dot menu
            <>
              {/* TODO: status dropdown (desktop only) goes here when StatusDropdown.jsx is ready:
              <div className="hidden xl:block">
                <StatusDropdown value="Follow Up" onChange={onStatusChange} />
              </div>
              */}

              <button
  type="button"
  onClick={onClose}
  className="h-auto rounded-md border border-[#DBDFE6] px-[10px] py-2 text-[11px] font-medium text-[#FF3300] hover:bg-orange-50 xl:h-7 xl:rounded-full xl:px-4"
>
  Close Chat
</button>

              <button
                type="button"
                onClick={() => {
                  setShowOptions(true);
                  onMenu?.();
                }}
                aria-label="More options"
                className="flex h-9 w-8 items-center justify-center text-slate-800 xl:h-auto xl:w-auto"
              >
                <MoreVertical size={18} />
              </button>
            </>
          )}
        </div>
      </div>

      <ChatOptionsMenu
        open={showOptions}
        onClose={() => setShowOptions(false)}
        agentList={agentList}
        onSaveOption={onSaveOption}
        onTransfer={onTransfer}
        onSchedule={(data) => console.log("Schedule:", data)}
        onCloseChat={onClose}
      />
    </>
  );
}