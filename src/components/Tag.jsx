const variants = {
  wa: "border-green-600 bg-green-600 text-white font-semibold",
  id: "border-blue-100 bg-blue-100 text-blue-700",
  outline: "border-slate-300 bg-white text-slate-700",
  danger: "border-red-500 bg-white text-red-600",
  success: "border-green-500 bg-white text-green-600",
};

export default function Tag({ label, variant = "outline" }) {
  return (
    <span
      className={`inline-flex h-5 items-center rounded border px-2 text-[10px] font-medium ${variants[variant]}`}
    >
      {label}
    </span>
  );
}