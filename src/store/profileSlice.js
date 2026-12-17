import { createAsyncThunk, createSelector, createSlice } from "@reduxjs/toolkit";

import { getProfile } from "../services/api";
import { mapProfile, toHeaderUser } from "../utils/profile";
import { ALL_CHANNEL_IDS, toChannelIds } from "../utils/channels";

/**
 * Loads the logged-in user's profile into the store.
 *  fetchProfile()                : skipped when the profile is already loaded or loading
 *  fetchProfile({ force: true }) : always re-fetches (use it after the profile is saved)
 */
export const fetchProfile = createAsyncThunk(
  "profile/fetch",
  async (_arg, { rejectWithValue }) => {
    try {
      return mapProfile(await getProfile());
    } catch (e) {
      return rejectWithValue(e.message || "Something went wrong.");
    }
  },
  {
    condition: (arg, { getState }) => {
      if (arg?.force) return true;
      const { data, status } = getState().profile;
      return !data && status !== "loading";
    },
  }
);

const initialState = {
  data: null, // mapped profile (see mapProfile in utils/profile.js)
  status: "idle", // "idle" | "loading" | "succeeded" | "failed"
  error: "",
};

const profileSlice = createSlice({
  name: "profile",
  initialState,
  reducers: {
    // Called on logout so the next user never sees the previous profile
    clearProfile: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProfile.pending, (state) => {
        state.status = "loading";
        state.error = "";
      })
      .addCase(fetchProfile.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.data = action.payload;
      })
      .addCase(fetchProfile.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload ?? action.error.message ?? "Something went wrong.";
      });
  },
});

export const { clearProfile } = profileSlice.actions;
export default profileSlice.reducer;

/* ---------------- selectors ---------------- */

export const selectProfile = (state) => state.profile.data;
export const selectProfileStatus = (state) => state.profile.status;
export const selectProfileError = (state) => state.profile.error;

// { initials, name, email, avatarUrl } for the header, sidebar and drawer (null until loaded)
export const selectHeaderUser = createSelector([selectProfile], (profile) =>
  profile ? toHeaderUser(profile) : null
);

// Channel ids the logged-in user may use: ["whatsapp"], ["chat"] or ["whatsapp", "chat"].
// Reads `channels` (array / "a,b") when the backend sends it, otherwise the single `channel`.
// While the profile is not loaded, or when it has no known channel (e.g. "Email"), all channels are
// returned, so the dropdown never ends up empty.
export const selectAllowedChannels = createSelector([selectProfile], (profile) => {
  const raw = profile?.channels?.length ? profile.channels : profile?.channel;
  const ids = toChannelIds(raw);
  return ids.length > 0 ? ids : ALL_CHANNEL_IDS;
});