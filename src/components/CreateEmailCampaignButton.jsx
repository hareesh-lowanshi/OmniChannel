
import { useState } from "react";
import { Plus } from "lucide-react";

import EmailCampaignModal from "./EmailCampaignModal";

export default function CreateEmailCampaignButton({ onCreate }) {
  const [open, setOpen] = useState(false);

  const handleCreate = async (form) => {
    await onCreate?.(form);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex h-[27px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-[#0B6CFB] px-3 py-1.5 text-xs font-medium leading-[15px] text-white transition hover:bg-blue-700 md:h-[42px] md:min-w-[181px] md:gap-2 md:px-4 md:py-0 md:text-[13px] md:leading-normal"
      >
        <Plus className="h-3.5 w-3.5 md:h-[15px] md:w-[15px]" />
        New Campaign
      </button>

      <EmailCampaignModal
        open={open}
        onClose={() => setOpen(false)}
        onSubmit={handleCreate}
      />
    </>
  );
}
