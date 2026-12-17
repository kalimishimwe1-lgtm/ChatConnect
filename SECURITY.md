# Security Policy

## Reporting a vulnerability

Please **do not** open a public issue for security problems.

Use GitHub's **Report a vulnerability** button under the repository's *Security* tab (private advisories). If that is unavailable, contact the maintainer privately via their GitHub profile.

Include what you found, steps to reproduce, and the impact. We aim to acknowledge reports within a few days.

## Deployment checklist

- Set a long random `SECRET`. Never use the example value.
- Serve over HTTPS and set `NODE_ENV=production`.
- Keep `.env` and database credentials out of version control.
- Use a managed PostgreSQL with backups, and restrict network access to it.
- Keep dependencies updated (`npm audit`, Dependabot).
- Run a TURN server with a shared secret if you offer calls publicly.

## Known limitations

Messages are not end-to-end encrypted and are stored in plain text in the database. Anyone with database access can read them.
