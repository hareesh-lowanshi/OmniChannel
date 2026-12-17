import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import Sidebar from "../../components/Sidebar";
import Header from "../../components/Header";
import MobileNavDrawer from "../../components/MobileNavDrawer";
import DispositionFilters from "../../components/DispositionFilters";
import DistributionSummaryCard from "../../components/DistributionSummaryCard";
import DistributionTable from "../../components/DistributionTable";

// Figma text style for the header title (Archivo)
const TITLE_CLASS = "truncate font-['Archivo'] text-[14px] font-medium leading-6 tracking-normal text-black md:text-[18px]";

const headerData = {
  title: "Disposition Dashboard",
  subtitle: "Track conversations by disposition",
  user: { initials: "JD", name: "John Doe", email: "john.doe@foentricks.com" },
};

// TODO: manager ke menu items/routes final hone par yahan badlo
const routeByMenuId = {
  contacts: "/manager/contacts",
  dashboard: "/agent",
  profile: "/profile",
};

/* ------------------------------------------------------------------ */
/* Mock data + API stubs (API aane par sirf yeh functions badalne hain) */
/* ------------------------------------------------------------------ */
const pad = (n) => String(n).padStart(2, "0");
const todayISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};
const defaultFilters = () => ({
  to: todayISO(),
  from: todayISO(),
  disposition: "All Dispositions",
  agent: "All Agents",
  status: "All Status",
  search: "",
  pageSize: 10,
});

const DISPOSITION_OPTIONS = ["All Dispositions", "As Drop", "Drop", "Follow Up", "Interested", "Sale"];
const AGENT_OPTIONS = ["All Agents", "Agent2"];
const STATUS_OPTIONS = ["All Status", "Active", "Pending", "Closed"];

const delay = (ms = 250) => new Promise((r) => setTimeout(r, ms));

// TODO(API): GET /reports/disposition-dashboard?to=&from=&disposition=&agent=&status=&search=&pageSize=
async function getDispositionDashboard() {
  await delay();
  // Figma abhi khaali state dikha raha hai, isliye default mock bhi khaali hai
  return { total: 0, rows: [] };
}
// TODO(API): GET /reports/disposition-dashboard/export?... (CSV)
async function exportDispositionDashboard() {
  await delay();
  return { ok: true };
}

export default function DispositionDashboard() {
  const navigate = useNavigate();
  const [showNavDrawer, setShowNavDrawer] = useState(false);

  const [filters, setFilters] = useState(defaultFilters);
  const [total, setTotal] = useState(0);
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async (f) => {
    setLoading(true);
    try {
      const data = await getDispositionDashboard(f);
      setTotal(data.total);
      setRows(data.rows);
    } finally {
      setLoading(false);
    }
  };

  // page khulte hi default filters se load
  useEffect(() => {
    load(filters);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="h-[100dvh] w-full overflow-hidden bg-[#0A6BFB]">
      {/* mobile: no outer padding/gap; desktop (md+): p-3 gap-3 */}
      <div className="flex h-full w-full md:gap-3 md:p-3">
        {/* Sidebar sirf desktop pe; mobile pe hidden */}
        <div className="hidden h-full md:block">
          <Sidebar onOpenMenu={() => setShowNavDrawer(true)} />
        </div>

        <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden bg-[#EEF2F8] md:rounded-2xl">
          <Header
            {...headerData}
            showAddContact={false}
            showProfileOnMobile
            onOpenMobileNav={() => setShowNavDrawer(true)}
            titleClassName={TITLE_CLASS}
          />

          <main className="min-h-0 flex-1 space-y-3 overflow-y-auto p-3 md:p-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <DispositionFilters
              value={filters}
              onChange={setFilters}
              onApply={() => load(filters)}
              onExport={() => exportDispositionDashboard(filters)}
              dispositions={DISPOSITION_OPTIONS}
              agents={AGENT_OPTIONS}
              statuses={STATUS_OPTIONS}
              busy={loading}
            />

            <div className="flex flex-col gap-3 lg:flex-row lg:items-start">
              <DistributionSummaryCard total={total} />
              <DistributionTable rows={rows} loading={loading} />
            </div>
          </main>
        </div>
      </div>

      <MobileNavDrawer
        open={showNavDrawer}
        onClose={() => setShowNavDrawer(false)}
        activeItem=""
        onNavigate={(id) => {
          setShowNavDrawer(false);
          const path = routeByMenuId[id];
          if (path) navigate(path);
        }}
      />
    </div>
  );
}