import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { Plus } from "lucide-react";

import Sidebar from "../../components/Sidebar";
import Header from "../../components/Header";
import MobileNavDrawer from "../../components/MobileNavDrawer";
import CreateUserButton from "../../components/CreateUserButton";
import UsersFilters from "../../components/UsersFilters";
import UsersTable from "../../components/UsersTable";
import UserPanel from "../../components/UserPanel";
import UsersCharts from "../../components/UsersCharts";
import ConfirmDialog from "../../components/ConfirmDialog";

import { createUser, deactivateUser, exportUsers, getUsers, updateUser } from "../../services/api";
import { downloadUsersCsv, toPayload, toUser } from "../../utils/users";

// Figma text style for the header title (Archivo)
const TITLE_CLASS = "truncate font-['Archivo'] text-[16px] font-semibold leading-6 tracking-normal text-black md:font-medium md:text-[18px]";

const headerData = {
  title: "Users",
  subtitle: "Manage agents and managers for your organization.",
};

const emptyFilters = { search: "", role: "all", status: "all" };
const DEFAULT_PAGE_SIZE = 10; // the Rows per page list offers 5 / 10 / 15 / 20

export default function Users() {
  const [showNavDrawer, setShowNavDrawer] = useState(false);

  const [users, setUsers] = useState([]);
  const [status, setStatus] = useState("loading"); // "loading" | "ready" | "failed"
  const [error, setError] = useState("");

  const [draft, setDraft] = useState(emptyFilters); // what is typed
  const [applied, setApplied] = useState(emptyFilters); // what the list uses (set by Apply)

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);

  // Side panel: null (closed) or { mode: "create" | "edit" | "reset", userId }
  const [panel, setPanel] = useState(null);
  const panelUser = users.find((u) => u.id === panel?.userId) ?? null;
  // The right column shows the side panel while one is open, and the charts the rest of the time
  const panelVisible = Boolean(panel && (panel.mode === "create" || panelUser));

  const [confirmUser, setConfirmUser] = useState(null); // user waiting for the Deactivate confirmation

  /* ---------------- load ---------------- */

  // Role and status go to the API (?role=&is_active=); the search text is matched on the loaded rows below.
  // Never throws: errors go to the banner.
  const appliedRole = applied.role;
  const appliedStatus = applied.status;

  const load = useCallback(
    async ({ silent = false, signal } = {}) => {
      if (!silent) setStatus("loading");
      try {
        const list = await getUsers({
          role: appliedRole === "all" ? "" : appliedRole,
          isActive: appliedStatus === "all" ? "" : appliedStatus === "active" ? 1 : 0,
          signal,
        });
        if (signal?.aborted) return;
        setUsers(list.map(toUser));
        setError("");
        setStatus("ready");
      } catch (err) {
        if (signal?.aborted) return;
        setError(err?.message || "Could not load users. Please try again.");
        setStatus("failed");
      }
    },
    [appliedRole, appliedStatus]
  );

  useEffect(() => {
    const controller = new AbortController();
    load({ signal: controller.signal });
    return () => controller.abort();
  }, [load]);

  const rows = useMemo(() => {
    const q = applied.search.trim().toLowerCase();
    return users.filter((u) => {
      if (q && !u.username.toLowerCase().includes(q) && !u.email.toLowerCase().includes(q)) return false;
      if (appliedRole !== "all" && u.role !== appliedRole) return false;
      if (appliedStatus === "active" && !u.active) return false;
      if (appliedStatus === "inactive" && u.active) return false;
      return true;
    });
  }, [users, applied.search, appliedRole, appliedStatus]);

  // Pagination runs on the filtered rows; the charts and Export use all of them, not just this page
  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize));
  const safePage = Math.min(page, pageCount);
  const pageRows = rows.slice((safePage - 1) * pageSize, safePage * pageSize);

  /* ---------------- import / export (filter card) ---------------- */

  // TODO (API step): import (no endpoint yet)
  const handleImport = (file) => toast(`Import "${file.name}": coming with the API step.`);

  
  // Export CSV: the backend builds the file (GET /manager/users/export)
const handleExport = async () => {
  try {
    downloadUsersCsv(await exportUsers());
  } catch (err) {
    toast.error(err?.message || "Could not export users. Please try again.");
  }
};

  /* ---------------- panel + row actions ---------------- */

  const closePanel = () => setPanel(null);

  // The panel shows the error itself if these throw. The list is re-fetched afterwards so it matches the backend.
  const handleSave = async (values) => {
    if (panel.mode === "create") {
      await createUser(toPayload(values));
      toast.success("User created successfully.");
    } else if (panel.mode === "edit") {
      await updateUser(panel.userId, toPayload(values));
      toast.success("User updated successfully.");
    } else {
      // Reset Password: the same PUT with the user's current details and the new password
      await updateUser(panelUser.id, toPayload({ ...panelUser, password: values.password }));
      toast.success("Password reset successfully.");
    }
    await load({ silent: true });
    closePanel();
  };

  // Deactivate (after the confirmation dialog) => DELETE /manager/users/:id; the user stays in the list as Inactive
  const handleDeactivate = async () => {
    const user = confirmUser;
    try {
      await deactivateUser(user.id);
      toast.success(`"${user.username}" deactivated.`);
      await load({ silent: true });
    } catch (err) {
      toast.error(err?.message || "Could not deactivate the user. Please try again.");
    } finally {
      setConfirmUser(null);
    }
  };

  // Activate => the same PUT as Edit, with the user's current details and is_active: 1
  const handleActivate = async (user) => {
    try {
      await updateUser(user.id, toPayload({ ...user, active: true }));
      toast.success(`"${user.username}" activated.`);
      await load({ silent: true });
    } catch (err) {
      toast.error(err?.message || "Could not activate the user. Please try again.");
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
                <CreateUserButton onCreate={() => setPanel({ mode: "create" })} />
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
            <UsersFilters
              values={draft}
              onChange={(name, value) => setDraft((d) => ({ ...d, [name]: value }))}
              onApply={() => {
                setApplied(draft);
                setPage(1);
              }}
              onImport={handleImport}
              onExport={handleExport}
              exportDisabled={status !== "ready" || rows.length === 0}
            />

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
                <UsersTable
                  rows={pageRows}
                  total={rows.length}
                  page={safePage}
                  pageSize={pageSize}
                  onPageChange={(p) => setPage(Math.min(Math.max(1, p), pageCount))}
                  onPageSizeChange={(n) => {
                    setPageSize(n);
                    setPage(1);
                  }}
                  activeId={panel?.mode === "create" ? null : panel?.userId}
                  onEdit={(u) => setPanel({ mode: "edit", userId: u.id })}
                  onResetPassword={(u) => setPanel({ mode: "reset", userId: u.id })}
                  onDeactivate={setConfirmUser}
                  onActivate={handleActivate}
                />
              )}

              {/* default: the charts. Edit / Create / Reset Password replace them with the side panel */}
              {!panelVisible && status === "ready" && <UsersCharts users={rows} />}

              {panelVisible && (
                <div className="fixed inset-x-0 bottom-0 z-30 lg:static lg:w-[340px] lg:shrink-0">
                  <UserPanel
                    key={`${panel.mode}-${panel.userId ?? "new"}`}
                    mode={panel.mode}
                    user={panelUser}
                    onSave={handleSave}
                    onClose={closePanel}
                  />
                </div>
              )}
            </div>
          </main>
        </div>
      </div>

      {/* mobile floating "Create User" (desktop pe header wala button hi rahega; panel khulne par hide) */}
      {!panelVisible && (
        <button
          type="button"
          onClick={() => setPanel({ mode: "create" })}
          className="fixed bottom-4 right-4 z-30 flex h-10 items-center gap-1.5 rounded-xl bg-[#0A6BFB] px-4 text-[13px] font-semibold text-white shadow-[0_6px_16px_rgba(10,107,251,0.3)] transition active:bg-blue-700 md:hidden"
        >
          <Plus className="h-4 w-4" />
          Create User
        </button>
      )}

      {confirmUser && (
        <ConfirmDialog
          message={`Deactivate "${confirmUser.username}"? They will no longer be able to log in. This can be undone later by editing them and re-enabling Active.`}
          confirmLabel="Deactivate"
          onConfirm={handleDeactivate}
          onCancel={() => setConfirmUser(null)}
        />
      )}

      <MobileNavDrawer open={showNavDrawer} onClose={() => setShowNavDrawer(false)} />
    </div>
  );
}