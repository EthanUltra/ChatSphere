const { PrismaClient } = require('@prisma/client')
const argon2 = require('argon2')

const prisma = new PrismaClient()

async function main() {
  const hash = await argon2.hash('Password1!')

  const alice = await prisma.user.upsert({
    where: { email: 'alice@demo.com' },
    update: {},
    create: { name: 'Alice Chen', email: 'alice@demo.com', password: hash }
  })
  const bob = await prisma.user.upsert({
    where: { email: 'bob@demo.com' },
    update: {},
    create: { name: 'Bob Smith', email: 'bob@demo.com', password: hash }
  })
  const carol = await prisma.user.upsert({
    where: { email: 'carol@demo.com' },
    update: {},
    create: { name: 'Carol Ray', email: 'carol@demo.com', password: hash }
  })

  const general = await prisma.channel.upsert({
    where: { name: 'general' },
    update: {},
    create: { name: 'general', description: 'Company-wide announcements' }
  })
  const dev = await prisma.channel.upsert({
    where: { name: 'dev' },
    update: {},
    create: { name: 'dev', description: 'Engineering discussions' }
  })
  const random = await prisma.channel.upsert({
    where: { name: 'random' },
    update: {},
    create: { name: 'random', description: 'Off-topic chat' }
  })

  for (const user of [alice, bob, carol]) {
    for (const channel of [general, dev, random]) {
      await prisma.channelMember.upsert({
        where: { userId_channelId: { userId: user.id, channelId: channel.id } },
        update: {},
        create: { userId: user.id, channelId: channel.id }
      })
    }
  }

  const msgs = [
    { content: 'Hey everyone! 👋', userId: alice.id, channelId: general.id },
    { content: 'Welcome to ChatSphere!', userId: bob.id, channelId: general.id },
    { content: 'Excited to be here', userId: carol.id, channelId: general.id },
    { content: 'Just pushed a fix for the auth bug', userId: alice.id, channelId: dev.id },
    { content: 'Nice, checking it now', userId: bob.id, channelId: dev.id },
    { content: 'Anyone up for coffee? ☕', userId: carol.id, channelId: random.id },
  ]

  for (const msg of msgs) {
    await prisma.message.create({ data: msg })
  }

  console.log('Seed complete. Demo accounts:')
  console.log('  alice@demo.com / Password1!')
  console.log('  bob@demo.com   / Password1!')
  console.log('  carol@demo.com / Password1!')
}

main().catch(console.error).finally(() => prisma.$disconnect())
