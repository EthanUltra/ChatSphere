const express = require('express')
const argon2 = require('argon2')
const jwt = require('jsonwebtoken')
const { z } = require('zod')
const { PrismaClient } = require('@prisma/client')

const router = express.Router()
const prisma = new PrismaClient()

const registerSchema = z.object({
  name: z.string().min(2).max(40),
  email: z.string().email(),
  password: z.string().min(8)
})

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
})

const CHANNELS = ['general', 'dev', 'random']

function sign(user) {
  return jwt.sign(
    { userId: user.id, userName: user.name },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  )
}

router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = registerSchema.parse(req.body)
    const existing = await prisma.user.findUnique({ where: { email } })
    if (existing) return res.status(409).json({ error: 'Email already registered' })
    const hashed = await argon2.hash(password)
    const user = await prisma.user.create({ data: { name, email, password: hashed } })

    // Auto-join default channels
    const channels = await prisma.channel.findMany({ where: { name: { in: CHANNELS } } })
    await prisma.channelMember.createMany({
      data: channels.map(c => ({ userId: user.id, channelId: c.id })),
      skipDuplicates: true
    })

    res.status(201).json({
      token: sign(user),
      user: { id: user.id, name: user.name, email: user.email }
    })
  } catch (err) {
    if (err.name === 'ZodError') return res.status(400).json({ error: err.errors[0].message })
    res.status(500).json({ error: 'Registration failed' })
  }
})

router.post('/login', async (req, res) => {
  try {
    const { email, password } = loginSchema.parse(req.body)
    const user = await prisma.user.findUnique({ where: { email } })
    if (!user) return res.status(401).json({ error: 'Invalid credentials' })
    const valid = await argon2.verify(user.password, password)
    if (!valid) return res.status(401).json({ error: 'Invalid credentials' })
    res.json({
      token: sign(user),
      user: { id: user.id, name: user.name, email: user.email }
    })
  } catch (err) {
    if (err.name === 'ZodError') return res.status(400).json({ error: err.errors[0].message })
    res.status(500).json({ error: 'Login failed' })
  }
})

module.exports = router
