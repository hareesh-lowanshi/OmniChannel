import { useNavigate } from "react-router-dom";
import { logout, LOGIN_PATH } from "./auth";
import { disconnectAgentSocket } from "../services/socket";

export default function useLogout() {
  const navigate = useNavigate();

  return () => {
    // Close the live connection first, so it never stays open for a logged-out user
    disconnectAgentSocket();
    logout();
    navigate(LOGIN_PATH, { replace: true });
  };
}