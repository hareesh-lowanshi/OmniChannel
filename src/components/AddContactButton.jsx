import { useState } from "react";
import { Plus } from "lucide-react";
import AddContactModal from "./AddContactModal";

/**
 * Blue "+ Add Contact" button for the header. Opens AddContactModal on click.
 *
 *  onAddContact({ name, phone, email }) : called when the modal is submitted (the API call
 *  lives in the page); if it throws, the modal shows the error
 */
export default function AddContactButton({ onAddContact }) {
  const [showAdd, setShowAdd] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setShowAdd(true)}
        className="flex h-[27px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-[#0B6CFB] px-3 py-1.5 text-xs font-medium leading-[15px] text-white transition hover:bg-blue-700
                   md:h-11 md:gap-2 md:bg-[#0A6BFB] md:px-5 md:py-0 md:text-[13px] md:leading-normal"
      >
        <Plus className="h-3.5 w-3.5 md:h-[15px] md:w-[15px]" />
        Add Contact
      </button>

      <AddContactModal open={showAdd} onClose={() => setShowAdd(false)} onSubmit={onAddContact} />
    </>
  );
}