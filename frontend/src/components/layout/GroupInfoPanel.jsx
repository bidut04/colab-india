import React from "react";
export default function GroupInfoPanel() {
  return (
    <div className="w-[20%] bg-gray-800 p-4 flex flex-col space-y-4">
      <h3 className="text-lg font-bold">Design group</h3>

      {/* Members */}
      <div className="flex -space-x-2">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="w-8 h-8 bg-green-500 rounded-full border-2 border-gray-800"></div>
        ))}
      </div>

      {/* Media */}
      <div>
        <h4 className="text-sm text-gray-400 mb-2">Media</h4>
        <div className="flex space-x-2">
          <div className="w-16 h-16 bg-pink-500 rounded-lg"></div>
          <div className="w-16 h-16 bg-indigo-500 rounded-lg"></div>
        </div>
      </div>

      {/* Actions */}
      <div className="space-y-2 text-sm">
        <button className="text-left w-full text-gray-400 hover:text-white">🔕 Mute notifications</button>
        <button className="text-left w-full text-red-500 hover:text-white">🚪 Exit group</button>
        <button className="text-left w-full text-red-600 hover:text-white">⚠️ Report group</button>
      </div>
    </div>
  );
}
