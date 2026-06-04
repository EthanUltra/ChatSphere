import { useEffect } from 'react'
import { useStore } from '../store'
import Sidebar from '../components/Sidebar'
import MessageList from '../components/MessageList'
import MessageInput from '../components/MessageInput'

export default function Chat() {
  const {
    user, activeChannel, activeDM,
    channels, fetchChannels, fetchUsers, fetchMessages, fetchDMs,
    messages, dmMessages, typing, wsConnected, connectWS, setActiveChannel
  } = useStore()

  useEffect(() => {
    connectWS()
    fetchChannels().then(async () => {
      const { channels } = useStore.getState()
      if (channels.length > 0) setActiveChannel(channels[0])
    })
    fetchUsers()
  }, [])

  useEffect(() => {
    if (activeChannel) fetchMessages(activeChannel.id)
  }, [activeChannel?.id])

  useEffect(() => {
    if (activeDM) fetchDMs(activeDM.id)
  }, [activeDM?.id])

  const currentMessages = activeChannel
    ? (messages[activeChannel.id] || [])
    : activeDM
    ? (dmMessages[activeDM.id] || [])
    : []

  const typingKey = activeChannel ? activeChannel.id : activeDM ? `dm:${activeDM.id}` : null
  const typingUsers = typingKey ? (typing[typingKey] || []) : []

  const headerName = activeChannel ? `#${activeChannel.name}` : activeDM ? activeDM.name : 'Select a channel'
  const headerSub = activeChannel?.description || (activeDM ? 'Direct message' : '')

  return (
    <div className="h-screen flex bg-gray-900 overflow-hidden">
      <Sidebar />

      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800">
          <div>
            <h2 className="font-semibold text-white">{headerName}</h2>
            {headerSub && <p className="text-xs text-gray-500">{headerSub}</p>}
          </div>
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${wsConnected ? 'bg-green-500' : 'bg-gray-600'}`} />
            <span className="text-xs text-gray-500">{wsConnected ? 'Live' : 'Connecting...'}</span>
          </div>
        </div>

        {/* Messages */}
        {(activeChannel || activeDM) ? (
          <>
            <MessageList
              messages={currentMessages}
              typingUsers={typingUsers}
              currentUserId={user?.id}
            />
            <MessageInput />
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <div className="w-16 h-16 chat-gradient rounded-2xl flex items-center justify-center mx-auto mb-4">
                <span className="text-white text-2xl font-bold">CS</span>
              </div>
              <p className="text-gray-400">Select a channel or DM to start chatting</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
