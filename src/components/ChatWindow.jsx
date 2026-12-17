import { MessageCircle } from "lucide-react";
import ChatHeader from "./ChatHeader";
import MessageList from "./MessageList";
import MessageInput from "./MessageInput";

/**
 *  onBack        : mobile back arrow (returns to the chat list)
 *  onOpenHistory : mobile tap on the name area ("tap here for contact info")
 *  onSendTemplate / onSendFile / onSendServerMedia : forwarded to the input bar
 */
export default function ChatWindow({
  chat,
  closed,
  messages,
  agentList,
  onSend,
  onSendTemplate,
  onSendFile,
  onSendServerMedia,
  onClose,
  onMenu,
  onSaveOption,
  onTransfer,
  onStatusChange,
  onBack,
  onOpenHistory,
}) {
  // No chat selected => empty state
  if (!chat) {
    return (
      <section className="flex h-full min-h-0 w-full flex-col items-center justify-center gap-2 overflow-hidden bg-white text-slate-400 xl:rounded-xl">
        <MessageCircle size={40} strokeWidth={1.5} />
        <p className="text-sm">Select a chat to start messaging</p>
      </section>
    );
  }

  return (
    <section className="flex h-full min-h-0 w-full flex-col overflow-hidden bg-white xl:rounded-xl">
      <ChatHeader
        contact={chat.contact}
        closed={closed}
        agentList={agentList}
        onClose={onClose}
        onMenu={onMenu}
        onSaveOption={onSaveOption}
        onTransfer={onTransfer}
        onStatusChange={onStatusChange}
        onBack={onBack}
        onOpenHistory={onOpenHistory}
      />
      <MessageList messages={messages} />
      {/* Figma shows the same input bar in all tabs, so it is not disabled here */}
      <MessageInput
        onSend={onSend}
        onSendTemplate={onSendTemplate}
        onSendFile={onSendFile}
        onSendServerMedia={onSendServerMedia}
      />
    </section>
  );
}