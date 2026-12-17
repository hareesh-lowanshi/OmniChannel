import MyProfile from "../pages/agent/Myprofile";
import Contacts from "../pages/agent/Contacts";
import MyCalls from "../pages/agent/MyCalls";

// Pages that every logged-in user can open, whatever the role (agent or manager)
const sharedRoutes = [
  { path: "/profile", element: <MyProfile /> },
  { path: "/contacts", element: <Contacts /> },
  { path: "/calls", element: <MyCalls /> },
];

export default sharedRoutes;