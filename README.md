# MDR Certification Platform

## Configuration and startup

Create the local configuration before the first start:

```bash
cp .env.example .env
```

Set the database credentials in `.env`, then start the services:

```bash
docker compose up --build
```

Docker Compose reads `.env` from the project root and passes the required
variables to each service. The backend requires `DATABASE_URL`; when running
it outside Compose, set this environment variable explicitly.

`.env` is excluded from Git. Keep real credentials out of `.env.example`.
If credentials contain URL-special characters, use a URL-encoded connection
string in `DATABASE_URL` while keeping `POSTGRES_PASSWORD` unchanged.

For an existing PostgreSQL volume, changing `.env` does not update the database
password. Update the database role password separately before changing the
connection settings.

## Development with automatic updates

Run from the project root using Docker Compose 2.32.0 or later:

```bash
docker compose -f docker-compose.yml -f docker-compose.dev.yml up --build --watch
```

Keep this command running while editing. Compose Watch synchronizes frontend
source files into the development container, where Next.js applies changes
with Fast Refresh. Backend source changes synchronize files and restart its
container. Changes to `package.json`, `package-lock.json`, or `requirements.txt`
automatically rebuild the corresponding service.

Local dependencies, build output, and `.env` files are excluded from
synchronization by the services' `.dockerignore` rules. After editing the root
`.env` or Compose configuration, run the command again to recreate the services
with the updated settings. PostgreSQL data and initialization scripts do not
reload on save.
