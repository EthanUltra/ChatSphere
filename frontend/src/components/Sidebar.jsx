import { useStore } from '../store'
import Avatar from './Avatar'

export default function Sidebar() {
  const {
    user, channels, users, activeChannel, activeDM,
    setActiveChannel, setActiveDM, online, unread, clearUnread, logout
  } = useStore()

  const otherUsers = users.filter(u => u.id !== user?.id)

  return (
    <div className="flex flex-col w-64 bg-gray-900 border-r border-gray-800 flex-shrink-0">
      {/* Workspace header */}
      <div className="px-4 py-4 border-b border-gray-800">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 chat-gradient rounded-lg flex items-center justify-center">
            <span className="text-white text-xs font-bold">CS</span>
          </div>
          <div>
            <p className="text-sm font-semibold text-white">ChatSphere</p>
            <p className="text-xs text-gray-500">{user?.name}</p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto py-4 space-y-6">
        {/* Channels */}
        <div>
          <p className="px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Channels</p>
          {channels.map(ch => {
            const isActive = activeChannel?.id === ch.id
            const count = unread[ch.id] || 0
            return (
              <button key={ch.id}
                onClick={() => { setActiveChannel(ch); clearUnread(ch.id) }}
                className={`w-full flex items-center gap-2.5 px-4 py-1.5 text-sm transition-colors ${
                  isActive ? 'bg-violet-900/40 text-white' : 'text-gray-400 hover:bg-gray-800 hover:text-gray-200'
                }`}>
                <span className="text-gray-500">#</span>
                <span className="flex-1 text-left truncate">{ch.name}</span>
                {count > 0 && !isActive && (
                  <span className="bg-violet-600 text-white text-xs rounded-full px-1.5 min-w-[18px] text-center">
                    {count}
                  </span>
                )}
              </button>
            )
          })}
        </div>

        {/* Direct Messages */}
        <div>
          <p className="px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Direct Messages</p>
          {otherUsers.map(u => {
            const isActive = activeDM?.id === u.id
            const isOnline = online.has(u.id)
            const count = unread[`dm:${u.id}`] || 0
            return (
              <button key={u.id}
                onClick={() => { setActiveDM(u); clearUnread(`dm:${u.id}`) }}
                className={`w-full flex items-center gap-2.5 px-4 py-1.5 transition-colors ${
                  isActive ? 'bg-violet-900/40' : 'hover:bg-gray-800'
                }`}>
                <Avatar name={u.name} online={isOnline} size="sm" />
                <span className={`flex-1 text-left text-sm truncate ${isActive ? 'text-white' : 'text-gray-400'}`}>
                  {u.name}
                </span>
                {count > 0 && !isActive && (
                  <span className="bg-violet-600 text-white text-xs rounded-full px-1.5 min-w-[18px] text-center">
                    {count}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </div>

      {/* User footer */}
      <div className="px-4 py-3 border-t border-gray-800 flex items-center gap-3">
        <Avatar name={user?.name || ''} online={true} size="md" />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-white truncate">{user?.name}</p>
          <p className="text-xs text-green-400">Online</p>
        </div>
        <button onClick={logout} className="text-gray-500 hover:text-gray-300 transition-colors" title="Sign out">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
        </button>
      </div>
    </div>
  )
}
