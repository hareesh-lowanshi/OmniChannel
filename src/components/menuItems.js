import {
  Activity,
  Clock,
  FileText,
  Headphones,
  Layers,
  Mail,
  Send,
  LayoutGrid,
  Megaphone,
  MessageCircle,
  MessageSquare,
  Phone,
  PhoneCall,
  // PanelsTopLeft,
  Plus,
  Radio,
  Settings,
  Tag,
  User,
  Users,
  Folder,
  Workflow,
} from "lucide-react";

// TODO: change this path to the file that exports ROLES in your project
import { ROLES } from "../utils/auth";

/**
 * Menu item shape (shared by the desktop Sidebar and the mobile drawer):
 *  - plain item : { id, label, Icon, path }
 *  - group      : { id, label, Icon, children: [{ id, label, path }] }  (no path of its own)
 *
 * To put several pages under one icon later, give an item `children` instead of `path`;
 * the Sidebar (flyout) and the drawer (accordion) already support it.
 *
 * Paths match src/routes/agentRoutes.jsx, managerRoutes.jsx and sharedRoutes.jsx.
 */
export const agentMenu = [
  { id: "dashboard", label: "Dashboard", Icon: LayoutGrid, path: "/agent" },
  { id: "contacts", label: "Contacts", Icon: Phone, path: "/contacts" },
  { id: "calls", label: "My Calls", Icon: PhoneCall, path: "/calls" },
  { id: "profile", label: "My profile", Icon: User, path: "/profile" },
];

export const managerMenu = [
  { id: "dashboard", label: "Dashboard", Icon: LayoutGrid, path: "/manager/dashboard" },
  // { id: "conversations", label: "Manager Workspace", Icon: PanelsTopLeft, path: "/manager" },
  { id: "chat-dashboard", label: "Chat Dashboard", Icon: MessageCircle, path: "/manager/whatsapp-chat-dashboard" },
  { id: "workflows", label: "All Workflows", Icon: Workflow, path: "/manager/workflows" },
  { id: "create-workflow", label: "Create Workflow", Icon: Plus, path: "/manager/flow-designer/new" },
  { id: "users", label: "Users", Icon: Users, path: "/manager/users" },
    { id: "softphone-accounts", label: "Softphone Accounts", Icon: Headphones, path: "/manager/sip" },
  { id: "queue-performance", label: "Queue Performance", Icon: Activity, path: "/manager/queueperformance" },
  { id: "apr-report", label: "APR Report", Icon: FileText, path: "/manager/apr-report" },
  { id: "pause-codes", label: "Pause Codes", Icon: Clock, path: "/manager/pausecodes" },
  { id: "dispositions", label: "Dispositions", Icon: Tag, path: "/manager/dispositions" },
  { id: "disposition-dashboard", label: "Disposition Dashboard", Icon: Layers, path: "/manager/disposition-dashboard" },
  // { id: "contacts", label: "Contacts", Icon: Phone, path: "/manager/contacts" },
  { id: "contacts", label: "Contacts", Icon: Phone, path: "/contacts" },
  { id: "calls", label: "Call Report", Icon: PhoneCall, path: "/manager/call-report" },
  { id: "channel-configuration", label: "Channel Configuration", Icon: Settings, path: "/manager/channel-configuration" },
  { id: "campaigns", label: "WhatsApp Campaigns", Icon: Megaphone, path: "/manager/whatsapp-campaigns" },
  { id: "templates", label: "WhatsApp Templates", Icon: MessageSquare, path: "/manager/whatsapp-templates" },
  { id: "profile", label: "My profile", Icon: User, path: "/profile" },
  { id: "broadcast-reports", label: "Broadcast Reports", Icon: Radio, path: "/manager/broadcast-reports" },
  { id: "email-templates", label: "Email Templates", Icon: Mail, path: "/manager/email-templates" },
  { id: "email-broadcast", label: "Email Broadcast", Icon: Send, path: "/manager/emailbroadcast" },
  { id: "file-storage", label: "File Storage Master", Icon: Folder, path: "/manager/file-storage" },
];

// Anything that is not a manager gets the agent menu
export const getMenuForRole = (role) => (role === ROLES.MANAGER ? managerMenu : agentMenu);

// True when the item (or any of its children) is the current page
export const isItemActive = (item, pathname) =>
  item.path === pathname || Boolean(item.children?.some((child) => child.path === pathname));