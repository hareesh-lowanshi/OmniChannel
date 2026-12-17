import { createContext, useContext } from "react";

/**
 * Actions and lists that the chat options menu needs (agents, dispositions and the handlers).
 * The workspace page provides them, so the menu works without the header passing them down.
 *
 *  { agents: [{ value, label }], dispositions: [{ value, label }],
 *    onTransfer({ agent, note }), onSaveDisposition(dispositionId), onCloseChat() }
 */
const ChatActionsContext = createContext(null);

export const useChatActions = () => useContext(ChatActionsContext);

export default ChatActionsContext;