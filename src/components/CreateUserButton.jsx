import { Plus } from "lucide-react";

/**
 * Blue "+ Create User" button for the header (same look as CreateQueueButton).
 *
 *  onCreate() : called on click; the page opens the side panel in "create" mode
 */
export default function CreateUserButton({ onCreate }) {
  return (
    <button
      type="button"
      onClick={() => onCreate?.()}
      className="flex h-[27px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-[#0B6CFB] px-3 py-1.5 text-xs font-medium leading-[15px] text-white transition hover:bg-blue-700
                 md:h-11 md:gap-2 md:bg-[#0A6BFB] md:px-5 md:py-0 md:text-[13px] md:leading-normal"
    >
      <Plus className="h-3.5 w-3.5 md:h-[15px] md:w-[15px]" />
      Create User
    </button>
  );
}