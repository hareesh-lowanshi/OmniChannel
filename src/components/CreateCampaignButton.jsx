import { useNavigate } from "react-router-dom";
import { Plus } from "lucide-react";

/**
 * Blue "+ Create Campaign" button for the header. Navigates to the WhatsApp Campaigns page.
 */
export default function CreateCampaignButton() {
  const navigate = useNavigate();

  return (
    <button
      type="button"
      onClick={() => navigate("/manager/whatsapp-campaigns")}
      className="flex h-[27px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-[#0B6CFB] px-3 py-1.5 text-xs font-medium leading-[15px] text-white transition hover:bg-blue-700
                 md:h-11 md:gap-2 md:bg-[#0A6BFB] md:px-5 md:py-0 md:text-[13px] md:leading-normal"
    >
      <Plus className="h-3.5 w-3.5 md:h-[15px] md:w-[15px]" />
      Create Campaign
    </button>
  );
}