import Pausecodes from "../pages/manager/PauseCodes";
import Queueperformance from "../pages/manager/QueuePerformance";
import AgentAprReport from "../pages/manager/AgentAprReport";
import Dispositions from "../pages/manager/Dispositions";
// import ManagerContacts from "../pages/manager/Contacts";
import DispositionDashboard from "../pages/manager/DispositionDashboard";
import ChannelConfiguration from "../pages/manager/ChannelConfiguration";
import WhatsAppCampaigns from "../pages/manager/WhatsAppCampaigns";
import WhatsAppTemplates from "../pages/manager/WhatsAppTemplates";
import WhatsAppChatDashboard from "../pages/manager/WhatsAppChatDashboard";
import WhatsAppChatOverview from "../pages/manager/WhatsAppChatOverview";
import BroadcastReports from "../pages/manager/BroadcastReports";
import EmailTemplates from "../pages/manager/EmailTemplates";
import EmailBroadcast from "../pages/manager/EmailBroadcast";
import FileStorageMaster from "../pages/manager/FileStorageMaster";
import AllWorkflows from "../pages/manager/AllWorkflows";
import FlowDesigner from "../pages/manager/FlowDesigner";
import Users from "../pages/manager/Users";
import SoftphoneAccounts from "../pages/manager/SoftphoneAccounts";
import ManagerConversations from "../pages/manager/ManagerConversations";
import CallReport from "../pages/manager/CallReport";


const managerRoutes = [
  { path: "/manager", element: <ManagerConversations /> },
  { path: "/manager/queueperformance", element: <Queueperformance /> },
  { path: "/manager/pausecodes", element: <Pausecodes /> },
  { path: "/manager/queueperformance", element: <Queueperformance /> },
  { path: "/manager/apr-report", element: <AgentAprReport /> },
  { path: "/manager/dispositions", element: <Dispositions /> },
  // { path: "/manager/contacts", element: <ManagerContacts /> },
  { path: "/manager/disposition-dashboard", element: <DispositionDashboard /> },
  { path: "/manager/channel-configuration", element: <ChannelConfiguration /> },
  { path: "/manager/whatsapp-campaigns", element: <WhatsAppCampaigns /> },
  { path: "/manager/whatsapp-templates", element: <WhatsAppTemplates /> },
  { path: "/manager/whatsapp-chat-dashboard", element: <WhatsAppChatDashboard /> },
  { path: "/manager/dashboard", element: <WhatsAppChatOverview /> },
  { path: "/manager/file-storage", element: <FileStorageMaster /> },
  { path: "/manager/broadcast-reports", element: <BroadcastReports /> },
  { path: "/manager/email-templates", element: <EmailTemplates /> },
  { path: "/manager/emailbroadcast", element: <EmailBroadcast /> },
  { path: "/manager/workflows", element: <AllWorkflows /> },
  { path: "/manager/flow-designer/new", element: <FlowDesigner /> },
  { path: "/manager/flow-designer/:id", element: <FlowDesigner /> },
 { path: "/manager/users", element: <Users /> },
  { path: "/manager/sip", element: <SoftphoneAccounts /> },
 { path: "/manager/call-report", element: <CallReport /> },
 
  
];

export default managerRoutes;