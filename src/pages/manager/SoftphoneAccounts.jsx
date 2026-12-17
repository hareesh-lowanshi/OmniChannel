import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Plus } from "lucide-react";

import Sidebar from "../../components/Sidebar";
import Header from "../../components/Header";
import MobileNavDrawer from "../../components/MobileNavDrawer";
import AddAccountButton from "../../components/AddAccountButton";
import SoftphoneTable from "../../components/SoftphoneTable";
import SoftphonePanel from "../../components/SoftphonePanel";
import RecentRegistrations from "../../components/RecentRegistrations";
import DisableSoftphoneDialog from "../../components/DisableSoftphoneDialog";

import { createSipAccount, disableSipAccount, getSipAccounts, getSipLog, getUsers, updateSipAccount } from "../../services/api";
import { toUser } from "../../utils/users";
import { toSipAccount, toSipLog, toSipPayload } from "../../utils/softphone";

// Figma text style for the header title (Archivo)
const TITLE_CLASS = "truncate font-['Archivo'] text-[16px] font-semibold leading-6 tracking-normal text-black md:font-medium md:text-[18px]";

const headerData = {
  title: "Softphone Accounts",
  subtitle: "Manage the SIP credentials your agents' browsers register with.",
};

const LOG_LIMIT = 25;

export default function SoftphoneAccounts() {
  const [showNavDrawer, setShowNavDrawer] = useState(false);

  const [accounts, setAccounts] = useState([]);
  const [logRows, setLogRows] = useState([]);
  const [agents, setAgents] = useState([]); // [{ id, username }] for the Agent dropdown
  const [status, setStatus] = useState("loading"); // "loading" | "ready" | "failed"
  const [error, setError] = useState("");

  // Side panel: null (closed) or { mode: "create" | "edit", accountId }
  const [panel, setPanel] = useState(null);
  const panelAccount = accounts.find((a) => a.id === panel?.accountId) ?? null;
  // The right column shows the side panel while one is open, and the recent registrations the rest of the time
  const panelVisible = Boolean(panel && (panel.mode === "create" || panelAccount));

  /* ---------------- load ---------------- */

  // GET /manager/sip/accounts, GET /manager/sip/log?limit=25 and GET /manager/users (for the Agent dropdown
  // and for the names in the log). Never throws: errors go to the banner.
  const load = useCallback(async ({ silent = false, signal } = {}) => {
    if (!silent) setStatus("loading");
    try {
      const [accountList, logList, userList] = await Promise.all([
        getSipAccounts({ signal }),
        getSipLog({ limit: LOG_LIMIT, signal }),
        getUsers({ signal }),
      ]);
      if (signal?.aborted) return;

      const agentList = userList.map(toUser).filter((u) => u.role === "agent");
      const names = new Map(agentList.map((u) => [u.id, u.username]));

      setAgents(agentList.map((u) => ({ id: u.id, username: u.username })));
      setAccounts(accountList.map(toSipAccount));
      setLogRows(logList.map((r) => toSipLog(r, names)));
      setError("");
      setStatus("ready");
    } catch (err) {
      if (signal?.aborted) return;
      setError(err?.message || "Could not load softphone accounts. Please try again.");
      setStatus("failed");
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    load({ signal: controller.signal });
    return () => controller.abort();
  }, [load]);

  const [confirmAccount, setConfirmAccount] = useState(null); // account waiting for the Disable confirmation

  const closePanel = () => setPanel(null);

  // The panel shows the error itself if these throw. The list is re-fetched afterwards so it matches the backend.
  const handleSave = async (values) => {
    if (panel.mode === "create") {
      await createSipAccount(toSipPayload(values));
      toast.success("Account added successfully.");
    } else {
      await updateSipAccount(panel.accountId, toSipPayload(values));
      toast.success("Account updated successfully.");
    }
    await load({ silent: true });
    closePanel();
  };

  // Disable (after the confirmation dialog) => DELETE /manager/sip/accounts/:id; the account stays in the list as Disabled
  const handleDisable = async () => {
    const account = confirmAccount;
    try {
      await disableSipAccount(account.id);
      toast.success(`${account.extension} disabled.`);
      await load({ silent: true });
    } catch (err) {
      toast.error(err?.message || "Could not disable the account. Please try again.");
    } finally {
      setConfirmAccount(null);
    }
  };

  // Enable => the same PUT as Edit, with the account's current details and is_active: 1 (passwords are not sent)
  const handleEnable = async (account) => {
    try {
      await updateSipAccount(account.id, toSipPayload({ ...account, enabled: true }));
      toast.success(`${account.extension} enabled.`);
      await load({ silent: true });
    } catch (err) {
      toast.error(err?.message || "Could not enable the account. Please try again.");
    }
  };

  return (
    <div className="h-[100dvh] w-full overflow-hidden bg-[#0A6BFB]">
      <div className="flex h-full w-full md:gap-3 md:p-3">
        <div className="hidden h-full md:block">
          <Sidebar onOpenMenu={() => setShowNavDrawer(true)} />
        </div>

        <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden bg-[#EEF2F8] md:rounded-2xl">
          <Header
            {...headerData}
            showAddContact={false}
            showProfileOnMobile
            onRefresh={() => load()}
            actions={
              <div className="hidden md:block">
                <AddAccountButton onAdd={() => setPanel({ mode: "create" })} />
              </div>
            }
            onOpenMobileNav={() => setShowNavDrawer(true)}
            titleClassName={TITLE_CLASS}
          />

          <main
            className={`min-h-0 flex-1 space-y-3 overflow-y-auto px-0 py-3 md:p-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
              panelVisible ? "max-lg:pb-96" : ""
            }`}
          >
            {status === "failed" && (
              <div
                role="alert"
                className="mx-3 flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-600 md:mx-0"
              >
                <span>{error}</span>
                <button type="button" onClick={() => load()} className="font-semibold hover:underline">
                  Retry
                </button>
              </div>
            )}

            {status === "loading" && <p className="py-10 text-center text-xs text-slate-400">Loading...</p>}

            <div className="flex flex-col items-stretch gap-3 px-3 pb-3 md:px-0 md:pb-0 lg:flex-row lg:items-start">
              {status === "ready" && (
                <SoftphoneTable
                  rows={accounts}
                  activeId={panel?.mode === "create" ? null : panel?.accountId}
                  onEdit={(a) => setPanel({ mode: "edit", accountId: a.id })}
                  onToggle={(a) => (a.enabled ? setConfirmAccount(a) : handleEnable(a))}
                />
              )}

              {/* default: recent registrations. Add / Edit replace them with the side panel */}
              {!panelVisible && status === "ready" && <RecentRegistrations items={logRows} />}

              {panelVisible && (
                <div className="fixed inset-x-0 bottom-0 z-30 lg:static lg:w-[420px] lg:shrink-0">
                  <SoftphonePanel
                    key={`${panel.mode}-${panel.accountId ?? "new"}`}
                    mode={panel.mode}
                    account={panelAccount}
                    agents={agents}
                    onSave={handleSave}
                    onClose={closePanel}
                  />
                </div>
              )}
            </div>
          </main>
        </div>
      </div>

      {/* mobile floating "Add account" (desktop pe header wala button hi rahega; panel khulne par hide) */}
      {!panelVisible && (
        <button
          type="button"
          onClick={() => setPanel({ mode: "create" })}
          className="fixed bottom-4 right-4 z-30 flex h-10 items-center gap-1.5 rounded-xl bg-[#0A6BFB] px-4 text-[13px] font-semibold text-white shadow-[0_6px_16px_rgba(10,107,251,0.3)] transition active:bg-blue-700 md:hidden"
        >
          <Plus className="h-4 w-4" />
          Add account
        </button>
      )}

      {confirmAccount && (
        <DisableSoftphoneDialog account={confirmAccount} onConfirm={handleDisable} onCancel={() => setConfirmAccount(null)} />
      )}

      <MobileNavDrawer open={showNavDrawer} onClose={() => setShowNavDrawer(false)} />
    </div>
  );
}