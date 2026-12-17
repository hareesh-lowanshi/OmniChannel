import { useState } from "react";
import { Plus } from "lucide-react";
import CreateTemplateModal from "./CreateTemplateModal";

/**
 * Blue "+ Create Template" button in the header. Clicking it opens CreateTemplateModal.
 *
 *  onCreate({ name, language, category, body })  (may throw; the modal shows the error)
 */
export default function CreateTemplateButton({ onCreate }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex h-11 items-center gap-2 rounded-lg bg-[#0A6BFB] px-5 text-[13px] font-medium text-white transition hover:bg-blue-700"
      >
        <Plus size={15} />
        Create Template
      </button>

      <CreateTemplateModal open={open} onClose={() => setOpen(false)} onSubmit={onCreate} />
    </>
  );
}