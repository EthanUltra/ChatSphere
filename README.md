# ChatSphere — Real-Time Chat Platform

A production-style messaging platform with real-time communication via WebSockets.

**Live demo:** https://chatsphere.ethanshrestha.ch

## Features

- Real-time messaging via WebSockets — messages appear instantly across all connected clients
- Public channels (#general, #dev, #random)
- Private direct messages between users
- Online presence — green dot shows who's currently active
- Typing indicators — "Alice is typing..." with animated dots
- Unread message badges on channels and DMs
- Message grouping — consecutive messages from the same user are grouped
- Persistent history — messages stored in PostgreSQL, loaded on join
- JWT authentication with auto-join to default channels on register

## Tech stack

| Layer | Tech |
|---|---|
| Backend | Node.js, Express, Prisma |
| Real-time | WebSockets (ws library) |
| Database | PostgreSQL (Neon) |
| Frontend | React, Vite, Tailwind CSS, Zustand |
| Auth | JWT |
| Deploy | Render (API + WebSocket), Hostpoint (frontend) |

## Local setup

```bash
git clone https://github.com/EthanUltra/chatsphere
cd chatsphere
docker compose up --build
```

Then seed the database:
```bash
docker exec chatsphere_api node prisma/seed.js
```

- Frontend: http://localhost:5173
- API: http://localhost:4000

Demo accounts (all use Password1!):
- alice@demo.com
- bob@demo.com
- carol@demo.com

Open two browser windows, sign in as different users and chat in real time.

## WebSocket events

| Event | Direction | Description |
|---|---|---|
| `message` | client → server | Send channel message |
| `dm` | client → server | Send direct message |
| `typing_start` | client → server | Start typing indicator |
| `typing_stop` | client → server | Stop typing indicator |
| `message` | server → all | Broadcast new message |
| `dm` | server → sender + recipient | Deliver DM |
| `typing` | server → others | Typing status update |
| `presence` | server → all | User online/offline |
| `online_list` | server → new client | Current online users |
