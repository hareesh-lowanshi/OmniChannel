import { configureStore } from "@reduxjs/toolkit";

import profileReducer from "./profileSlice";
import templatesReducer from "./templatesSlice";
import webchatReducer from "./webchatSlice";
import managerQueueReducer from "./managerQueueSlice";

export const store = configureStore({
  reducer: {
    profile: profileReducer,
    templates: templatesReducer,
    webchat: webchatReducer,
    managerQueue: managerQueueReducer,
  },
});