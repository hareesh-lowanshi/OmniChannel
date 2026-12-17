import { createSlice } from "@reduxjs/toolkit";

const webchatSlice = createSlice({
  name: "webchat",
  initialState: {
    unreadByConversation: {}, // { [conversationId]: count }
    lastTextByConversation: {}, // { [conversationId]: latest visitor text } (from webchat:new_message)
    popups: [], // [{ conversationId, name, channel, text, at }] chats assigned to this agent, waiting to be accepted
    acceptedIds: {}, // { [conversationId]: true } accepted in this session, no popup for them again
  },
  reducers: {
    addUnread: (state, action) => {
      const id = String(action.payload);
      state.unreadByConversation[id] = (state.unreadByConversation[id] ?? 0) + 1;
    },
    clearUnread: (state, action) => {
      delete state.unreadByConversation[String(action.payload)];
    },
    setLastText: (state, action) => {
      const { conversationId, text } = action.payload;
      if (text) state.lastTextByConversation[String(conversationId)] = text;
    },
    // One popup per conversation: a repeated notice of the same chat only refreshes its card
    showPopup: (state, action) => {
      const { conversationId, name, channel } = action.payload;
      const id = String(conversationId);
      if (state.acceptedIds[id]) return;

      const item = {
        conversationId,
        name: name ?? "",
        channel: channel ?? "chat", // "whatsapp" | "chat" | "instagram" (ids of the header ChannelSelect)
        text: state.lastTextByConversation[id] ?? "",
        at: Date.now(),
      };
      const index = state.popups.findIndex((p) => String(p.conversationId) === id);
      if (index >= 0) state.popups[index] = item;
      else state.popups.push(item);
    },
    dismissPopup: (state, action) => {
      state.popups = state.popups.filter((p) => String(p.conversationId) !== String(action.payload));
    },
    markAccepted: (state, action) => {
      state.acceptedIds[String(action.payload)] = true;
    },
  },
});

export const { addUnread, clearUnread, setLastText, showPopup, dismissPopup, markAccepted } = webchatSlice.actions;
export const selectUnreadByConversation = (state) => state.webchat.unreadByConversation;
export const selectWebchatPopups = (state) => state.webchat.popups;
export default webchatSlice.reducer;