import { create } from 'zustand'
import axios from 'axios'

const API = import.meta.env.VITE_API_URL || ''
const WS_BASE = import.meta.env.VITE_WS_URL || ''

export const api = axios.create({ baseURL: `${API}/api` })

api.interceptors.request.use(cfg => {
  const token = localStorage.getItem('cs_token')
  if (token) cfg.headers.Authorization = `Bearer ${token}`
  return cfg
})

export const useStore = create((set, get) => ({
  // Auth
  user: null,
  token: localStorage.getItem('cs_token'),

  login: async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password })
    localStorage.setItem('cs_token', data.token)
    set({ user: data.user, token: data.token })
  },

  register: async (name, email, password) => {
    const { data } = await api.post('/auth/register', { name, email, password })
    localStorage.setItem('cs_token', data.token)
    set({ user: data.user, token: data.token })
  },

  logout: () => {
    localStorage.removeItem('cs_token')
    get().ws?.close()
    set({ user: null, token: null, ws: null, messages: {}, dmMessages: {} })
  },

  // Chat state
  channels: [],
  users: [],
  activeChannel: null,
  activeDM: null,
  messages: {},       // channelId -> Message[]
  dmMessages: {},     // userId -> DM[]
  online: new Set(),
  typing: {},         // key -> [{userId, userName}]
  unread: {},         // key -> count
  ws: null,
  wsConnected: false,

  setActiveChannel: (channel) => set({ activeChannel: channel, activeDM: null }),
  setActiveDM: (user) => set({ activeDM: user, activeChannel: null }),

  fetchChannels: async () => {
    const { data } = await api.get('/channels')
    set({ channels: data.channels })
  },

  fetchUsers: async () => {
    const { data } = await api.get('/users')
    set({ users: data.users })
  },

  fetchMessages: async (channelId) => {
    const { data } = await api.get(`/channels/${channelId}/messages`)
    set(s => ({ messages: { ...s.messages, [channelId]: data.messages } }))
  },

  fetchDMs: async (userId) => {
    const { data } = await api.get(`/users/${userId}/dm`)
    set(s => ({ dmMessages: { ...s.dmMessages, [userId]: data.messages } }))
  },

  sendMessage: (content) => {
    const { ws, activeChannel, activeDM, user } = get()
    if (!ws || !content.trim()) return
    if (activeChannel) {
      ws.send(JSON.stringify({ type: 'message', channelId: activeChannel.id, content }))
    } else if (activeDM) {
      ws.send(JSON.stringify({ type: 'dm', toUserId: activeDM.id, content }))
    }
  },

  sendTyping: (isTyping) => {
    const { ws, activeChannel, activeDM } = get()
    if (!ws) return
    const type = isTyping ? 'typing_start' : 'typing_stop'
    if (activeChannel) ws.send(JSON.stringify({ type, channelId: activeChannel.id }))
    else if (activeDM) ws.send(JSON.stringify({ type, toUserId: activeDM.id }))
  },

  connectWS: () => {
    const { ws, token } = get()
    if (ws) return

    const base = WS_BASE || (window.location.protocol === 'https:' ? `wss://${window.location.host}` : `ws://localhost:4000`)
    const socket = new WebSocket(`${base}/ws?token=${token}`)

    socket.onopen = () => set({ wsConnected: true })
    socket.onclose = () => set({ wsConnected: false, ws: null })

    socket.onmessage = (e) => {
      const msg = JSON.parse(e.data)
      const { activeChannel, activeDM, user } = get()

      switch (msg.type) {
        case 'message': {
          const m = msg.message
          set(s => {
            const existing = s.messages[m.channelId] || []
            const isActive = activeChannel?.id === m.channelId
            const unread = isActive ? s.unread : {
              ...s.unread,
              [m.channelId]: (s.unread[m.channelId] || 0) + 1
            }
            return {
              messages: { ...s.messages, [m.channelId]: [...existing, m] },
              unread
            }
          })
          break
        }
        case 'dm': {
          const m = msg.message
          const otherId = m.fromUserId === user?.id ? m.toUserId : m.fromUserId
          set(s => {
            const existing = s.dmMessages[otherId] || []
            const isActive = activeDM?.id === otherId
            const unread = isActive ? s.unread : {
              ...s.unread,
              [`dm:${otherId}`]: (s.unread[`dm:${otherId}`] || 0) + 1
            }
            return {
              dmMessages: { ...s.dmMessages, [otherId]: [...existing, m] },
              unread
            }
          })
          break
        }
        case 'online_list':
          set({ online: new Set(msg.users.map(u => u.userId)) })
          break
        case 'presence': {
          set(s => {
            const next = new Set(s.online)
            if (msg.status === 'online') next.add(msg.userId)
            else next.delete(msg.userId)
            return { online: next }
          })
          break
        }
        case 'typing': {
          const key = msg.channelId || `dm:${msg.userId}`
          set(s => {
            const current = s.typing[key] || []
            if (msg.typing) {
              const updated = current.filter(u => u.userId !== msg.userId)
              return { typing: { ...s.typing, [key]: [...updated, { userId: msg.userId, userName: msg.userName }] } }
            } else {
              return { typing: { ...s.typing, [key]: current.filter(u => u.userId !== msg.userId) } }
            }
          })
          break
        }
      }
    }

    set({ ws: socket })
  },

  clearUnread: (key) => {
    set(s => ({ unread: { ...s.unread, [key]: 0 } }))
  }
}))
