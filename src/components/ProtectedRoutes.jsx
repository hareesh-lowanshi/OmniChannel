import { useEffect } from "react";
import { Navigate, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  clearAuth,
  getHomePath,
  getRole,
  getTokenExpiry,
  isAuthenticated,
  LOGIN_PATH,
} from "../utils/auth";

export default function ProtectedRoute({ allowedRoles }) {
  const location = useLocation();
  const navigate = useNavigate();

  // Auto logout the moment the token expires, even while the page is open
  useEffect(() => {
    const exp = getTokenExpiry();
    if (!exp) return undefined;
    const ms = Math.min(Math.max(exp - Date.now(), 0), 2 ** 31 - 1);
    const timer = setTimeout(() => {
      clearAuth();
      navigate(`${LOGIN_PATH}?expired=1`, { replace: true });
    }, ms);
    return () => clearTimeout(timer);
  }, [navigate, location.pathname]);

  // Not logged in -> login page (remember where the user was going)
  if (!isAuthenticated()) {
    return <Navigate to={LOGIN_PATH} state={{ from: location }} replace />;
  }

  // Logged in but role not allowed -> send to their own dashboard
  const role = getRole();
  if (allowedRoles && !allowedRoles.includes(role)) {
    return <Navigate to={getHomePath(role)} replace />;
  }

  return <Outlet />;
}