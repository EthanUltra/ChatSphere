const express = require('express')
const { PrismaClient } = require('@prisma/client')
const auth = require('../middleware/auth')

const router = express.Router()
const prisma = new PrismaClient()

router.use(auth)

router.get('/', async (req, res) => {
  const users = await prisma.user.findMany({
    select: { id: true, name: true, email: true },
    orderBy: { name: 'asc' }
  })
  res.json({ users })
})

router.get('/me', async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.userId },
    select: { id: true, name: true, email: true }
  })
  res.json({ user })
})

router.get('/:id/dm', async (req, res) => {
  const messages = await prisma.directMessage.findMany({
    where: {
      OR: [
        { fromUserId: req.userId, toUserId: req.params.id },
        { fromUserId: req.params.id, toUserId: req.userId }
      ]
    },
    include: { from: { select: { id: true, name: true } } },
    orderBy: { createdAt: 'asc' },
    take: 100
  })
  res.json({ messages })
})

module.exports = router
