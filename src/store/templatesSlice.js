import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import { getWhatsappTemplates } from "../services/api";
import { mapTemplates } from "../utils/agentTemplates";

/**
 * Loads the approved WhatsApp templates into the store.
 *  fetchTemplates()                : skipped when the list is already loaded or loading
 *  fetchTemplates({ force: true }) : always re-fetches
 */
export const fetchTemplates = createAsyncThunk(
  "templates/fetch",
  async (_arg, { rejectWithValue }) => {
    try {
      return mapTemplates(await getWhatsappTemplates());
    } catch (e) {
      return rejectWithValue(e.message || "Could not load templates.");
    }
  },
  {
    condition: (arg, { getState }) => {
      if (arg?.force) return true;
      const { status } = getState().templates;
      return status === "idle" || status === "failed";
    },
  }
);

const initialState = {
  items: [], // mapped templates (see mapTemplates in utils/whatsappTemplates.js)
  status: "idle", // "idle" | "loading" | "succeeded" | "failed"
  error: "",
};

const templatesSlice = createSlice({
  name: "templates",
  initialState,
  reducers: {
    // Can be called on logout, like clearProfile
    clearTemplates: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTemplates.pending, (state) => {
        state.status = "loading";
        state.error = "";
      })
      .addCase(fetchTemplates.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload;
      })
      .addCase(fetchTemplates.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload ?? action.error.message ?? "Could not load templates.";
      });
  },
});

export const { clearTemplates } = templatesSlice.actions;
export default templatesSlice.reducer;

/* ---------------- selectors ---------------- */

export const selectTemplates = (state) => state.templates.items;
export const selectTemplatesStatus = (state) => state.templates.status;
export const selectTemplatesError = (state) => state.templates.error;