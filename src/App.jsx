import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useDispatch } from "react-redux";
import { Toaster } from "react-hot-toast";

import AppRoutes from "./routes/AppRoutes";
import { isAuthenticated } from "./utils/auth";
import { clearProfile, fetchProfile } from "./store/profileSlice";

export default function App() {
  const dispatch = useDispatch();
  const { pathname } = useLocation();

  // Runs on every route change (so also right after login and logout):
  // logged in  -> load the profile (skipped if it is already loaded)
  // logged out -> clear it, so the next user never sees the old profile
  useEffect(() => {
    if (isAuthenticated()) dispatch(fetchProfile());
    else dispatch(clearProfile());
  }, [pathname, dispatch]);

  return (
    <>
      <AppRoutes />
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3500,
          style: {
            fontFamily: "Inter, sans-serif",
            fontSize: "13px",
            fontWeight: 500,
            color: "#0A0A0A",
            border: "1px solid #E2E8F0",
            borderRadius: "12px",
          },
        }}
      />
    </>
  );
}