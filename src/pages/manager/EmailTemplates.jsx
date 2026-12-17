import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";

import Sidebar from "../../components/Sidebar";
import Header from "../../components/Header";
import MobileNavDrawer from "../../components/MobileNavDrawer";
import EmailTemplatesFilters from "../../components/EmailTemplatesFilters";
import EmailTemplatesTable from "../../components/EmailTemplatesTable";
import EmailTemplateModal from "../../components/EmailTemplateModal";

import {
  getEmailTemplates,
  updateEmailTemplate,
  deleteEmailTemplate,
} from "../../services/api";
import {
  mapEmailTemplates,
  toEmailTemplatePayload,
} from "../../utils/emailTemplates";

const headerData = {
  title: "Email Templates",
  subtitle: "Reusable subject and body content for campaigns and email flow nodes.",
  user: { initials: "JD", name: "John Doe", email: "john.doe@foentricks.com" },
};

const STATUS_OPTIONS = [
  { value: "", label: "All Status" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];

const defaultFilters = () => ({ search: "", status: "" });

export default function EmailTemplates() {
  const [showNavDrawer, setShowNavDrawer] = useState(false);

  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(null);

  const [filters, setFilters] = useState(defaultFilters);
  const [applied, setApplied] = useState(defaultFilters);

  // Fetch templates from API with abort controller support
  const load = useCallback(async ({ silent = false, signal } = {}) => {
    if (!silent) setLoading(true);
    try {
      const data = await getEmailTemplates({ signal });
      if (signal?.aborted) return;
      setTemplates(mapEmailTemplates(data));
      setError("");
    } catch (e) {
      if (signal?.aborted) return;
      setError(e.message || "Something went wrong.");
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    load({ signal: controller.signal });
    return () => controller.abort();
  }, [load]);

  // Client-side filtering logic based on applied search and status
  const visible = useMemo(() => {
    const q = applied.search.trim().toLowerCase();
    return templates.filter((t) => {
      const matchStatus = !applied.status || t.status === applied.status;
      const matchSearch =
        !q || [t.name, t.subject, t.category].some((v) => String(v ?? "").toLowerCase().includes(q));
      return matchStatus && matchSearch;
    });
  }, [templates, applied]);

  const handleSearch = () => setApplied(filters);

  const handleUpdate = async (form) => {
    const payload = toEmailTemplatePayload(form);
    await updateEmailTemplate(editing.id, payload);
    toast.success("Email template updated successfully.");
    await load({ silent: true });
  };

  const handleDelete = async (template) => {
    if (!window.confirm(`Delete "${template.name}"? This cannot be undone.`)) return;
    try {
      await deleteEmailTemplate(template.id);
      toast.success(`"${template.name}" deleted successfully.`);
      await load({ silent: true });
    } catch (e) {
      toast.error(e.message || "Could not delete. Please try again.");
    }
  };

  return (
    <div className="h-[100dvh] w-full overflow-hidden bg-[#0A6BFB] font-sans">
      <div className="flex h-full w-full md:gap-3 md:p-3">
        <div className="hidden h-full md:block">
          <Sidebar />
        </div>

        <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden bg-[#EEF2F8] md:rounded-2xl">
          <Header
            {...headerData}
            showAddContact={false}
            onOpenMobileNav={() => setShowNavDrawer(true)}
          />

          <main className="min-h-0 min-w-0 flex-1 space-y-3 overflow-y-auto overflow-x-hidden p-3 md:p-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {error && (
              <div
                role="alert"
                className="flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-600"
              >
                <span>{error}</span>
                <button type="button" onClick={() => load()} className="font-semibold hover:underline">
                  Retry
                </button>
              </div>
            )}

            <EmailTemplatesFilters
              value={filters}
              onChange={setFilters}
              onSearch={handleSearch}
              statusOptions={STATUS_OPTIONS}
            />

            <section className="min-w-0 rounded-xl border border-slate-200/70 bg-white p-3 md:p-4">
              <EmailTemplatesTable
                templates={visible}
                loading={loading}
                onEdit={setEditing}
                onDelete={handleDelete}
              />
            </section>
          </main>
        </div>
      </div>

      <EmailTemplateModal
        open={!!editing}
        initial={editing}
        onClose={() => setEditing(null)}
        onSubmit={handleUpdate}
      />

      <MobileNavDrawer open={showNavDrawer} onClose={() => setShowNavDrawer(false)} />
    </div>
  );
}