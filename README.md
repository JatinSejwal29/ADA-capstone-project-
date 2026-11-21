# University Campus Management System

Full-stack MERN capstone: React + Vite + Tailwind (client), Express + MongoDB + Mongoose (server), JWT auth, Socket.IO.

## Status
- [x] Phase 1: project setup, Express server, MongoDB connection, folder structure

## Setup
Requires Node 20+ and a running MongoDB.

```bash
# server
cd server && cp .env.example .env && npm install && npm run dev
# client (new terminal)
cd client && npm install && npm run dev
```

- API: http://localhost:5001/api/health
- Client: http://localhost:5173 (proxies `/api` to the server)

## Structure
`server/` config, controllers, models, routes, middleware, services, sockets, utils, seed · `client/` React app
