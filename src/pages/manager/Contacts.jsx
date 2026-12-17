import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import Sidebar from "../../components/Sidebar";
import Header from "../../components/Header";
import MobileNavDrawer from "../../components/MobileNavDrawer";
import ManagerContactsTable from "../../components/ManagerContactsTable";
import SelectCustomerPanel from "../../components/SelectCustomerPanel";

const headerData = {
  title: "Contacts",
  subtitle: "Manage contacts and visitor conversations",
  user: { initials: "JD", name: "John Doe", email: "john.doe@foentricks.com" },
};

// TODO: manager ke menu items/routes final hone par yahan badlo
const routeByMenuId = {
  contacts: "/manager/contacts",
  dashboard: "/",
  profile: "/profile",
};

/* ------------------------------------------------------------------ */
/* Mock data + API stubs (API aane par sirf yeh functions badalne hain) */
/* ------------------------------------------------------------------ */
const MOCK_CONTACTS = [
  { id: 1, visitor: "P-001", phone: "+1 (415) 555-0198", messageType: "livechat", email: "sarah.j@email.com", lastActivity: "Aug 10, 2025", lastMessage: "Hi, I'd like to schedule a demo for next week" },
  { id: 2, visitor: "P-002", phone: "+1 (212) 555-0347", messageType: "mail", email: "m.chen@company.org", lastActivity: "Aug 12, 2025", lastMessage: "Following up on my previous email regarding pricing" },
  { id: 3, visitor: "P-002", phone: "+1 (212) 555-0347", messageType: "whatsapp", email: "m.chen@company.org", lastActivity: "Aug 12, 2025", lastMessage: "Following up on my previous email regarding pricing" },
  { id: 4, visitor: "P-003", phone: "+1 (305) 555-0621", messageType: "call", email: "e.rodriguez@mail.net", lastActivity: "Aug 09, 2025", lastMessage: "Can you send me the details again?" },
  { id: 5, visitor: "P-004", phone: "+1 (628) 555-0483", messageType: "call", email: "d.kim@workspace.io", lastActivity: "Aug 11, 2025", lastMessage: "Following up on my previous email regarding pricing" },
  { id: 6, visitor: "P-005", phone: "+1 (773) 555-0752", messageType: "whatsapp", email: "a.patel@domain.com", lastActivity: "Aug 13, 2025", lastMessage: "Following up on my previous email regarding pricing" },
  { id: 7, visitor: "P-003", phone: "+1 (305) 555-0621", messageType: "livechat", email: "e.rodriguez@mail.net", lastActivity: "Aug 09, 2025", lastMessage: "Can you send me the details again?" },
  { id: 8, visitor: "P-004", phone: "+1 (628) 555-0483", messageType: "whatsapp", email: "d.kim@workspace.io", lastActivity: "Aug 11, 2025", lastMessage: "Interested in the premium plan" },
  { id: 9, visitor: "P-005", phone: "+1 (773) 555-0752", messageType: "livechat", email: "a.patel@domain.com", lastActivity: "Aug 13, 2025", lastMessage: "Following up on my previous email regarding pricing" },
  { id: 10, visitor: "P-005", phone: "+1 (773) 555-0752", messageType: "call", email: "a.patel@domain.com", lastActivity: "Aug 13, 2025", lastMessage: "Thanks for the quick response" },
];

const MOCK_CUSTOMERS = ["Customer Name", "Customer Name", "Customer Name", "Customer Name"];

const delay = (ms = 250) => new Promise((r) => setTimeout(r, ms));

// TODO(API): GET /contacts
async function getContacts() {
  await delay();
  return MOCK_CONTACTS;
}
// TODO(API): GET /customers
async function getCustomers() {
  await delay();
  return MOCK_CUSTOMERS;
}
// TODO(API): PUT /contacts/:id/customer  body: { customer }
async function linkCustomerToContact(contactId, customer) {
  await delay();
  return { ok: true, contactId, customer };
}
// TODO(API): POST /contacts/import (multipart/form-data)
async function importContacts() {
  await delay();
  return { ok: true };
}

export default function ManagerContacts() {
  const navigate = useNavigate();
  const [showNavDrawer, setShowNavDrawer] = useState(false);

  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [customers, setCustomers] = useState([]);
  const [selectedContact, setSelectedContact] = useState(null);
  const [selectedCustomer, setSelectedCustomer] = useState("");

  useEffect(() => {
    let alive = true;
    Promise.all([getContacts(), getCustomers()]).then(([c, cust]) => {
      if (!alive) return;
      setContacts(c);
      setCustomers(cust);
      setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, []);

  const handleSelectContact = (contact) => {
    setSelectedContact(contact);
    setSelectedCustomer("");
  };

  const assignCustomer = async (name) => {
    setSelectedCustomer(name);
    if (selectedContact) {
      await linkCustomerToContact(selectedContact.id, name); // TODO(API)
    }
  };

  return (
    <div className="h-[100dvh] w-full overflow-hidden bg-[#0A6BFB]">
      {/* mobile: no outer padding/gap; desktop (md+): p-3 gap-3 */}
      <div className="flex h-full w-full md:gap-3 md:p-3">
        {/* Sidebar sirf desktop pe; mobile pe hidden */}
        <div className="hidden h-full md:block">
          <Sidebar onOpenMenu={() => setShowNavDrawer(true)} />
        </div>

        <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden bg-[#EEF2F8] md:rounded-2xl">
          <Header {...headerData} onOpenMobileNav={() => setShowNavDrawer(true)} />

          <main className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-3 md:p-4 lg:flex-row lg:items-start [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <ManagerContactsTable
              contacts={contacts}
              loading={loading}
              selectedId={selectedContact?.id}
              onSelect={handleSelectContact}
              onImport={importContacts} // TODO(API)
            />

            <SelectCustomerPanel
              customers={customers}
              selected={selectedCustomer}
              onChange={assignCustomer}
              onSelectFromList={assignCustomer}
            />
          </main>
        </div>
      </div>

      <MobileNavDrawer
        open={showNavDrawer}
        onClose={() => setShowNavDrawer(false)}
        activeItem="contacts"
        onNavigate={(id) => {
          setShowNavDrawer(false);
          const path = routeByMenuId[id];
          if (path) navigate(path);
        }}
      />
    </div>
  );
}