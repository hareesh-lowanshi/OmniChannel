import { useState } from "react";
import { Plus } from "lucide-react";
import PauseCodeModal from "./PauseCodeModal";

/**
 * Blue "+ Create Pause Code" button for the header. Opens PauseCodeModal in create mode.
 *
 *  onCreate({ name, code, description, color, status }) : called on modal submit
 */
export default function CreatePauseCodeButton({ onCreate }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex h-[27px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-[#0B6CFB] px-3 py-1.5 text-xs font-medium leading-[15px] text-white transition hover:bg-blue-700
                   md:h-[42px] md:w-[185px] md:gap-2 md:bg-[#0A6BFB] md:px-0 md:py-0 md:text-[13px] md:leading-normal"
      >
        <Plus className="h-3.5 w-3.5 md:h-[15px] md:w-[15px]" />
        Create Pause Code
      </button>

      <PauseCodeModal open={open} onClose={() => setOpen(false)} onSubmit={onCreate} />
    </>
  );
}