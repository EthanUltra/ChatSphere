require('dotenv').config()
const http = require('http')
const app = require('./app')
const { createWSS } = require('./ws/handler')
const { execSync } = require('child_process')

const PORT = process.env.PORT || 4000

if (process.env.NODE_ENV === 'production') {
  try {
    console.log('Running database migration...')
    execSync('npx prisma db push', { stdio: 'inherit' })
    execSync('node prisma/seed.js', { stdio: 'inherit' })
  } catch (err) {
    console.error('Migration/seed error:', err.message)
  }
}

const server = http.createServer(app)
createWSS(server)

server.listen(PORT, () => {
  console.log(`ChatSphere running on port ${PORT}`)
})
