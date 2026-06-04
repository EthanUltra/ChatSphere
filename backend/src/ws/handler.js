const { WebSocketServer, WebSocket } = require('ws')
const jwt = require('jsonwebtoken')
const { PrismaClient } = require('@prisma/client')
const url = require('url')

const prisma = new PrismaClient()

// Map: userId -> Set of ws connections
const clients = new Map()
// Map: userId -> userName
const online = new Map()
// Map: `${userId}:${channelId}` -> timeout
const typingTimers = new Map()

function broadcast(data, excludeUserId = null) {
  const msg = JSON.stringify(data)
  clients.forEach((sockets, userId) => {
    if (userId === excludeUserId) return
    sockets.forEach(ws => {
      if (ws.readyState === WebSocket.OPEN) ws.send(msg)
    })
  })
}

function sendTo(userId, data) {
  const sockets = clients.get(userId)
  if (!sockets) return
  const msg = JSON.stringify(data)
  sockets.forEach(ws => {
    if (ws.readyState === WebSocket.OPEN) ws.send(msg)
  })
}

function setOnline(userId, userName) {
  online.set(userId, userName)
  broadcast({ type: 'presence', userId, userName, status: 'online' })
}

function setOffline(userId) {
  const sockets = clients.get(userId) || new Set()
  if (sockets.size === 0) {
    online.delete(userId)
    broadcast({ type: 'presence', userId, status: 'offline' })
    clients.delete(userId)
  }
}

function createWSS(server) {
  const wss = new WebSocketServer({ server, path: '/ws' })

  wss.on('connection', (ws, req) => {
    const { query } = url.parse(req.url, true)
    let userId, userName

    try {
      const payload = jwt.verify(query.token, process.env.JWT_SECRET)
      userId = payload.userId
      userName = payload.userName
    } catch {
      ws.close(1008, 'Unauthorised')
      return
    }

    // Track connection
    if (!clients.has(userId)) clients.set(userId, new Set())
    clients.get(userId).add(ws)
    setOnline(userId, userName)

    // Send current online list to this client
    const onlineList = []
    online.forEach((name, uid) => onlineList.push({ userId: uid, userName: name }))
    ws.send(JSON.stringify({ type: 'online_list', users: onlineList }))

    ws.on('message', async (raw) => {
      let msg
      try { msg = JSON.parse(raw) } catch { return }

      switch (msg.type) {

        case 'message': {
          if (!msg.channelId || !msg.content?.trim()) return
          const saved = await prisma.message.create({
            data: { content: msg.content.trim(), userId, channelId: msg.channelId },
            include: { user: { select: { id: true, name: true } } }
          })
          broadcast({
            type: 'message',
            message: {
              id: saved.id,
              content: saved.content,
              channelId: msg.channelId,
              createdAt: saved.createdAt,
              user: saved.user
            }
          })
          break
        }

        case 'dm': {
          if (!msg.toUserId || !msg.content?.trim()) return
          const saved = await prisma.directMessage.create({
            data: { content: msg.content.trim(), fromUserId: userId, toUserId: msg.toUserId },
            include: { from: { select: { id: true, name: true } } }
          })
          const dmMsg = {
            type: 'dm',
            message: {
              id: saved.id,
              content: saved.content,
              fromUserId: userId,
              toUserId: msg.toUserId,
              createdAt: saved.createdAt,
              from: saved.from
            }
          }
          sendTo(userId, dmMsg)
          sendTo(msg.toUserId, dmMsg)
          break
        }

        case 'typing_start': {
          const key = `${userId}:${msg.channelId || msg.toUserId}`
          broadcast({ type: 'typing', userId, userName, channelId: msg.channelId, toUserId: msg.toUserId, typing: true }, userId)
          if (typingTimers.has(key)) clearTimeout(typingTimers.get(key))
          typingTimers.set(key, setTimeout(() => {
            broadcast({ type: 'typing', userId, userName, channelId: msg.channelId, toUserId: msg.toUserId, typing: false }, userId)
            typingTimers.delete(key)
          }, 3000))
          break
        }

        case 'typing_stop': {
          const key = `${userId}:${msg.channelId || msg.toUserId}`
          if (typingTimers.has(key)) {
            clearTimeout(typingTimers.get(key))
            typingTimers.delete(key)
          }
          broadcast({ type: 'typing', userId, userName, channelId: msg.channelId, toUserId: msg.toUserId, typing: false }, userId)
          break
        }
      }
    })

    ws.on('close', () => {
      const sockets = clients.get(userId)
      if (sockets) {
        sockets.delete(ws)
        setOffline(userId)
      }
    })

    ws.on('error', () => {
      const sockets = clients.get(userId)
      if (sockets) {
        sockets.delete(ws)
        setOffline(userId)
      }
    })
  })

  return wss
}

module.exports = { createWSS }
