import React, { useState } from "react";
import { ChevronDown, GitFork } from "lucide-react";

export default function ChatOptionsModal({ isOpen, onClose }) {
  const [selectedOption, setSelectedOption] = useState("Follow Up");

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="relative w-[360px] rounded-2xl bg-white p-6 text-left shadow-xl">
        
        {/* Header */}
        <h2 className="mb-4 text-xl font-bold text-gray-900">Chat Options</h2>

        {/* Select Options Section */}
        <div className="mb-6">
          <label className="mb-2 block text-sm font-medium text-slate-500">
            Select Options
          </label>
          <div className="relative">
            <div className="flex items-center justify-between rounded-xl border border-gray-200 bg-white p-3">
              <div className="flex items-center gap-3 w-full">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-purple-100 text-purple-600">
                  <GitFork size={18} />
                </span>
                <select
                  value={selectedOption}
                  onChange={(e) => setSelectedOption(e.target.value)}
                  className="w-full appearance-none bg-transparent font-medium text-gray-800 outline-none cursor-pointer pr-8 z-10"
                >
                  <option value="Follow Up">Follow Up</option>
                  <option value="Option 2">Option 2</option>
                  <option value="Option 3">Option 3</option>
                </select>
              </div>
              <ChevronDown size={18} className="absolute right-3 text-gray-500 pointer-events-none" />
            </div>
          </div>

          <div className="mt-3 flex justify-end">
            <button 
              onClick={() => console.log('Saved:', selectedOption)}
              className="rounded-xl bg-blue-600 px-6 py-2 font-medium text-white transition hover:bg-blue-700"
            >
              Save
            </button>
          </div>
        </div>

        {/* Call Options Section */}
        <div className="mb-6">
          <label className="mb-2 block text-sm font-medium text-slate-500">
            Call Options
          </label>
          <div className="flex gap-3">
            <button className="flex-1 rounded-xl bg-blue-600 py-2.5 px-4 font-medium text-white transition hover:bg-blue-700">
              Transfer Call
            </button>
            <button className="flex-1 rounded-xl bg-blue-400 py-2.5 px-4 font-medium text-white transition hover:bg-blue-500">
              Schedule
            </button>
          </div>
        </div>

        <hr className="mb-5 border-gray-200" />

        {/* Close Button */}
        <button 
          onClick={onClose}
          className="w-full rounded-full border border-gray-200 py-2.5 font-medium text-orange-600 transition hover:bg-red-50"
        >
          Close Chat
        </button>

      </div>
    </div>
  );
}