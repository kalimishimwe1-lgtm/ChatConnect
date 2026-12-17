# ChatConnect

A self-hostable, real-time chat app built with **Node.js, Express, Socket.IO and PostgreSQL**. It supports direct messages, private groups and voice and video calls. It also has an admin panel for switching features on and off.

[**Live demo**](https://chat-connect-ps95.onrender.com/) · [Report a bug](../../issues/new?template=bug_report.md) · [Request a feature](../../issues/new?template=feature_request.md) · [Contributing](CONTRIBUTING.md)

## Features

| Area | What you get |
| --- | --- |
| Messaging | Real-time direct text and image messages, typing indicators, search |
| Receipts | One check = sent, two grey = delivered, blue = read (stored per message) |
| Groups | Private groups, member-only access, group history in PostgreSQL |
| Calls | Audio and video calls over WebRTC (STUN built in, optional TURN) |
| Voice notes | Record and send voice messages |
| Profiles | Name, about text, presence status, profile pictures (JPEG/PNG/GIF/WebP, max 2 MB) |
| Admin panel | Enable or disable features globally, and disable individual users |
| Ops | `/health` endpoint, Docker image, Docker Compose, Render blueprint |

## Quick start (Docker)

You need [Docker](https://docs.docker.com/get-docker/) with Compose.

```bash
git clone https://github.com/kalimishimwe1-lgtm/ChatConnect.git
cd ChatConnect
cp .env.example .env        # then set SECRET to a long random value
docker compose up --build
```

Open <http://localhost:3000>, click **Register**, and create two accounts in two browsers to try it out.

Stop with `docker compose down`. Add `-v` to also delete the database volume.

## Run without Docker

You need Node.js 20+ and a PostgreSQL database.

```bash
npm install
cp .env.example .env        # point DATABASE_URL at your database, set SECRET
npm run dev                 # auto-reload, or `npm start`
```

Tables are created automatically on first start. There is no separate migration step.

## Configuration

All settings are environment variables (see [`.env.example`](.env.example)).

| Variable | Required | Description |
| --- | --- | --- |
| `DATABASE_URL` | yes | PostgreSQL connection string |
| `SECRET` | yes | Secret for signing session cookies. Use 48+ random bytes. |
| `PORT` | no | HTTP port (default `3000`) |
| `ADMIN_CONTACT_NOS` | no | Comma-separated phone numbers promoted to admin at startup |
| `TURN_URLS` | no | Comma-separated TURN URLs, for calls across strict NATs |
| `TURN_SHARED_SECRET` | no | coturn `static-auth-secret`; short-lived credentials are generated per user |

### Making yourself an admin

1. Register an account.
2. Set `ADMIN_CONTACT_NOS` to that account's phone number and restart.
3. The account now sees the admin controls. Feature toggles and user access changes are stored in the database.

## Deploying

- **Render**: `render.yaml` is a ready blueprint. Create a PostgreSQL database (for example on [Neon](https://neon.tech)), then set `DATABASE_URL`. `SECRET` is generated for you.
- **Anything that runs Docker**: build the `Dockerfile`, set the environment variables, expose port 3000 and use `/health` for health checks.
- Use **HTTPS** in production. Session cookies are marked `secure` when `NODE_ENV=production`.
- **Run a single instance.** Real-time delivery uses in-process Socket.IO. To scale out, add a shared Socket.IO adapter (for example Redis) first.
- For calls to work reliably on mobile and corporate networks, run a TURN server such as [coturn](https://github.com/coturn/coturn) and set `TURN_URLS` and `TURN_SHARED_SECRET`.

## Project structure

```
app.js                 Express + session + Socket.IO bootstrap
auth/                  Passport (phone + password), route guards
controller/            Registration logic
db/database.js         Pool and auto-created schema
routes/index.js        HTTP routes (pages, profile, groups, admin, ICE servers)
services/              Data access (Server.js), feature flags, uploads
socket/                Socket.IO handlers: messaging, presence, calls
views/                 EJS templates (login, registration, chat)
public/                Browser JS and CSS
docs/                  Architecture notes and diagram
```

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for how the pieces fit together.

## Security notes

- Passwords are hashed with bcrypt; sessions are stored in PostgreSQL.
- Database queries are parameterised.
- Uploads are size-limited and checked by file signature, not just by extension.
- Never commit `.env`. See [SECURITY.md](SECURITY.md) to report a vulnerability.

## Known limitations

- Messages are stored in plain text in PostgreSQL. There is no end-to-end encryption.
- No automated test suite yet. Contributions are welcome (see below).
- Moving from an older MongoDB-based version does not copy data. Users have to register again.

## Contributing

Contributions of every size are welcome: bug reports, docs, tests, features. Please read [CONTRIBUTING.md](CONTRIBUTING.md) and our [Code of Conduct](CODE_OF_CONDUCT.md) first.

## License

[ISC](LICENSE)

Includes [Bootstrap](https://getbootstrap.com/) and [SB Admin](https://startbootstrap.com/template/sb-admin) styles, both MIT licensed.
