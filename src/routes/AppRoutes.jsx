import { Navigate, useRoutes } from "react-router-dom";

import Login from "../pages/Login";
import Signup from "../pages/Signup";
import ProtectedRoute from "../components/ProtectedRoutes";
import agentRoutes from "./agentRoutes";
import managerRoutes from "./managerRoutes";
import sharedRoutes from "./sharedRoutes";
import { getHomePath, getRole, isAuthenticated, LOGIN_PATH, ROLES } from "../utils/auth";

export default function AppRoutes() {
  return useRoutes([
    { path: LOGIN_PATH, element: <Login /> },
    { path: "/signup", element: <Signup /> },
    {
      element: <ProtectedRoute allowedRoles={[ROLES.AGENT]} />,
      children: agentRoutes,
    },
    {
      element: <ProtectedRoute allowedRoles={[ROLES.MANAGER]} />,
      children: managerRoutes,
    },
    {
      // pages open to every logged-in role (e.g. My Profile)
      element: <ProtectedRoute allowedRoles={[ROLES.AGENT, ROLES.MANAGER]} />,
      children: sharedRoutes,
    },
    {
      path: "*",
      element: <Navigate to={isAuthenticated() ? getHomePath(getRole()) : LOGIN_PATH} replace />,
    },
  ]);
}