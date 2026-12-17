/**
 * Confirmation popup for Disable (same text as the old backend page).
 *  account      : the softphone account that is about to be disabled ({ extension, agent })
 *  onConfirm()  : Disable clicked,  onCancel() : Cancel clicked or click outside
 */
export default function DisableSoftphoneDialog({ account, onConfirm, onCancel }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
      onClick={onCancel}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="disable-softphone-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[350px] rounded-2xl bg-white p-5 shadow-[0_12px_32px_rgba(15,23,42,0.18)]"
      >
        <h2 id="disable-softphone-title" className="text-[14px] font-semibold leading-[150%] text-[#1F2937]">
          Disable the softphone for {account.extension}?
        </h2>
        <p className="mt-2 text-[12px] font-normal leading-[150%] text-[#4B5563]">
          {account.agent} will lose their softphone. Their SIP account on the PBX is not touched — this only stops the
          browser being given the credentials.
        </p>

        <div className="mt-4 flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="h-8 rounded-lg bg-slate-100 px-4 text-[11px] font-medium text-slate-700 hover:bg-slate-200"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="h-8 rounded-lg bg-red-600 px-4 text-[11px] font-medium text-white hover:bg-red-700"
          >
            Disable
          </button>
        </div>
      </div>
    </div>
  );
}