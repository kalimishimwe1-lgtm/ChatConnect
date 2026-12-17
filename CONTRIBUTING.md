# Contributing to ChatConnect

Thanks for helping out. This guide gets you from zero to a pull request.

## Ways to contribute

- Report bugs or suggest features via [issues](../../issues).
- Improve the docs, since typos and unclear steps count.
- Pick an issue labelled `good first issue` or `help wanted`.
- Add tests. The project has none yet, so this is very valuable.

## Set up a dev environment

```bash
git clone https://github.com/<your-username>/ChatConnect.git
cd ChatConnect
npm install
cp .env.example .env
```

Easiest database: `docker compose up postgres -d`. Then in `.env` change the host in `DATABASE_URL` from `postgres` to `localhost`. Then run:

```bash
npm run dev      # starts on http://localhost:3000 with auto-reload
npm run check    # syntax-checks all JavaScript
```

## Pull request workflow

1. Fork the repo and create a branch: `git checkout -b fix/short-description`.
2. Make a focused change. One topic per PR is easier to review.
3. Run `npm run check` and try the feature in two browser windows.
4. Commit with a clear message, for example `Fix unread badge after reconnect`.
5. Open a PR describing **what** changed and **why**, with screenshots for UI changes.

## Code guidelines

- Use parameterised SQL (`$1`, `$2`). Never build queries by string concatenation.
- Validate and authorise on the server. The browser is not trusted.
- New features that users might want off should get an entry in `services/featurePermissions.js`.
- Schema changes go in `db/database.js` as idempotent statements (`IF NOT EXISTS`) so existing databases upgrade on startup.
- Keep secrets out of the repo and out of logs.

## Security issues

Don't open a public issue. Follow [SECURITY.md](SECURITY.md).

## Conduct

Everyone is expected to follow the [Code of Conduct](CODE_OF_CONDUCT.md).
