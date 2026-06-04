const express = require('express')
const cors = require('cors')

const authRoutes = require('./routes/auth')
const channelRoutes = require('./routes/channels')
const userRoutes = require('./routes/users')

const app = express()

app.set('trust proxy', 1)

app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}))

app.use(express.json())

app.get('/api/health', (req, res) => res.json({ status: 'ok' }))
app.use('/api/auth', authRoutes)
app.use('/api/channels', channelRoutes)
app.use('/api/users', userRoutes)

module.exports = app
