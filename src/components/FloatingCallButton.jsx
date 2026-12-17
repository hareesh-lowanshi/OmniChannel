import { Phone } from "lucide-react";

/**
 *  onClick       : starts the call flow
 *  size          : "md" (44px, default) | "lg" (52px)
 *  positionClass : position classes. Default => bottom-right inside a `relative` parent.
 */
export default function FloatingCallButton({
  onClick,
  size = "md",
  positionClass = "absolute bottom-4 right-4",
}) {
  const dim = size === "lg" ? "h-[52px] w-[52px]" : "h-11 w-11";
  const icon = size === "lg" ? 22 : 19;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Start call"
      className={`${positionClass} flex ${dim} items-center justify-center rounded-full bg-[#0A6BFB] text-white shadow-[0_6px_16px_rgba(10,107,251,0.4)] hover:bg-blue-700`}
    >
      <Phone size={icon} />
    </button>
  );
}