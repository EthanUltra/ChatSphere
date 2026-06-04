import { useEffect, useRef } from 'react'
import Avatar from './Avatar'
import { useStore } from '../store'

function formatTime(ts) {
  return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

function groupMessages(messages) {
  const groups = []
  let last = null
  for (const msg of messages) {
    const userId = msg.user?.id || msg.fromUserId
    const name = msg.user?.name || msg.from?.name || 'Unknown'
    if (last && last.userId === userId) {
      last.messages.push(msg)
    } else {
      last = { userId, name, messages: [msg] }
      groups.push(last)
    }
  }
  return groups
}

export default function MessageList({ messages = [], typingUsers = [], currentUserId }) {
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages.length, typingUsers.length])

  const groups = groupMessages(messages)

  return (
    <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
      {groups.length === 0 && (
        <div className="flex items-center justify-center h-full">
          <p className="text-gray-600 text-sm">No messages yet — say hello! 👋</p>
        </div>
      )}

      {groups.map((group, gi) => {
        const isOwn = group.userId === currentUserId
        return (
          <div key={gi} className={`flex gap-3 ${isOwn ? 'flex-row-reverse' : ''}`}>
            <Avatar name={group.name} online={null} size="md" />
            <div className={`flex flex-col gap-1 max-w-[70%] ${isOwn ? 'items-end' : 'items-start'}`}>
              <div className="flex items-center gap-2">
                {!isOwn && <span className="text-xs font-medium text-gray-400">{group.name}</span>}
                <span className="text-xs text-gray-600">{formatTime(group.messages[0].createdAt)}</span>
              </div>
              {group.messages.map((msg, mi) => (
                <div key={mi}
                  className={`px-4 py-2 rounded-2xl text-sm leading-relaxed ${
                    isOwn
                      ? 'bg-violet-600 text-white rounded-tr-sm'
                      : 'bg-gray-800 text-gray-100 rounded-tl-sm'
                  }`}>
                  {msg.content}
                </div>
              ))}
            </div>
          </div>
        )
      })}

      {typingUsers.length > 0 && (
        <div className="flex gap-3">
          <div className="w-8 h-8 bg-gray-700 rounded-xl flex items-center justify-center">
            <span className="text-gray-400 text-xs font-semibold">
              {typingUsers[0].userName.charAt(0)}
            </span>
          </div>
          <div className="bg-gray-800 px-4 py-3 rounded-2xl rounded-tl-sm flex items-center gap-1">
            <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
            <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
            <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
          </div>
          <span className="text-xs text-gray-500 self-end pb-1">
            {typingUsers.map(u => u.userName).join(', ')} typing...
          </span>
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  )
}
