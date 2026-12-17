
export default function EmailCampaignStatus({ status = "Completed" }) {
  const isCompleted = status.toLowerCase() === "completed";

  return (
    <span
      className={`inline-flex min-h-[19px] items-center justify-center
        rounded-full border px-2 py-[2px] text-[10px] font-semibold
        uppercase leading-[13px] tracking-[0.15px]
        ${
          isCompleted
            ? "border-emerald-200 bg-emerald-50 text-emerald-600"
            : "border-amber-200 bg-amber-50 text-amber-600"
        }`}
    >
      {status}
    </span>
  );
}
