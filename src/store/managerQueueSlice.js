import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  snapshot: null, // last manager:queue:snapshot payload: { ...queueData, reason, at }
  error: "", // message of the last manager:queue:error
};

const managerQueueSlice = createSlice({
  name: "managerQueue",
  initialState,
  reducers: {
    setSnapshot: (state, action) => {
      state.snapshot = action.payload;
      state.error = "";
    },
    setQueueError: (state, action) => {
      state.error = action.payload;
    },
    // The stream was closed (the last page using it was left): drop the data so nothing stale shows later
    resetManagerQueue: () => initialState,
  },
});

export const { setSnapshot, setQueueError, resetManagerQueue } = managerQueueSlice.actions;
export const selectManagerQueue = (state) => state.managerQueue;
export default managerQueueSlice.reducer;