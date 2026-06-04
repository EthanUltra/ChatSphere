const express = require('express')
const { PrismaClient } = require('@prisma/client')
const auth = require('../middleware/auth')

const router = express.Router()
const prisma = new PrismaClient()

router.use(auth)

router.get('/', async (req, res) => {
  const channels = await prisma.channel.findMany({
    include: { _count: { select: { members: true } } },
    orderBy: { name: 'asc' }
  })
  res.json({ channels })
})

router.get('/:id/messages', async (req, res) => {
  const messages = await prisma.message.findMany({
    where: { channelId: req.params.id },
    include: { user: { select: { id: true, name: true } } },
    orderBy: { createdAt: 'asc' },
    take: 100
  })
  res.json({ messages })
})

router.post('/:id/join', async (req, res) => {
  await prisma.channelMember.upsert({
    where: { userId_channelId: { userId: req.userId, channelId: req.params.id } },
    update: {},
    create: { userId: req.userId, channelId: req.params.id }
  })
  res.json({ success: true })
})

module.exports = router
