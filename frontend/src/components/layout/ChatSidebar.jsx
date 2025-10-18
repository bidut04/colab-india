import React from 'react'

const ChatSidebar = () => {
  return (
    <div className="w-[20%] bg-gray-800 p-4 flex flex-col">
      {/* User avatar and search */}
      <div className="flex items-center justify-between mb-4">
        <div className="w-10 h-10 rounded-full bg-gray-600"></div>
        <button className="text-red-400">🔔</button>
      </div>
      <input
        type="text"
        placeholder="Search"
        className="bg-gray-700 text-white p-2 rounded mb-4 outline-none"
      />

      {/* Group List */}
      <div className="flex-1 overflow-y-auto space-y-4">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="flex items-center space-x-2 p-2 rounded hover:bg-gray-700">
            <div className="w-10 h-10 rounded-full bg-pink-500"></div>
            <div className="flex-1">
              <div className="text-sm font-bold">John Doe</div>
              <div className="text-xs text-gray-400">Thank you</div>
            </div>
            <span className="text-xs text-gray-400">2:15</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default ChatSidebar

