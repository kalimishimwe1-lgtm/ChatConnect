# Architecture

```
Browser (EJS pages + vanilla JS)
   │  HTTP (login, register, profile, groups, admin, /ice-servers)
   │  WebSocket via Socket.IO (messages, presence, typing, call signalling)
   ▼
Express app (app.js)
   ├─ express-session ──► PostgreSQL (user_sessions table)
   ├─ Passport (phone + password, bcrypt)
   ├─ routes/index.js
   └─ Socket.IO (socket/*) shares the same session, so sockets are authenticated
                      │
                      ▼
               services/Server.js  ──►  PostgreSQL (pg Pool)
```

Calls are peer-to-peer WebRTC. The server only relays signalling (`call:*` events); media flows directly between browsers, or via TURN when a direct path is not possible.

An editable diagram is in [`ChatConnectArchitecture.excalidraw`](ChatConnectArchitecture.excalidraw). Open it at <https://excalidraw.com>.

## Data model

| Table | Purpose |
| --- | --- |
| `users` | Account, profile, role (`user`/`admin`) and active flag |
| `chat_messages` | Direct messages with `delivered_at` / `read_at` receipts |
| `chat_groups`, `chat_group_members` | Private groups and membership |
| `chat_group_messages` | Group messages |
| `app_feature_permissions` | Admin-controlled feature switches |
| `user_sessions` | Express sessions (created by `connect-pg-simple`) |

All tables are created or upgraded idempotently by `initializeDatabase()` in `db/database.js` at startup.

## Feature switches

`services/featurePermissions.js` lists the switchable features: messaging, groups, audio calls, video calls, voice notes, search, profile, presence. Admins toggle them from the UI. HTTP routes check them with `requireFeature(...)` and socket handlers check `sobj.isFeatureEnabled(...)`. Admins bypass the checks.

## Socket events

| Event | Direction | Purpose |
| --- | --- | --- |
| `send-message`, `receive-message` | both | Send and receive direct or group messages |
| `load-message` | client → server | Load conversation history |
| `messages-read` | client → server | Mark a conversation read (blue ticks) |
| `typing` | both | Typing indicator |
| `set-presence` | client → server | Change online/away/etc. |
| `call:start`, `call:join`, `call:signal`, `call:decline`, `call:leave` | both | WebRTC call signalling |

## Scaling

Socket.IO state is in-process, so run **one** instance. For several, add `@socket.io/redis-adapter` and sticky sessions.
