# Deploying the backend on a Linux VM with Docker

This runs the FastAPI API, the Celery worker, Redis and an nginx reverse
proxy on one VM using `docker-compose.vm.yml`. PostgreSQL can either stay
external (e.g. AWS RDS) or run on the VM with `--profile localdb`.

The backend image is **built by GitHub Actions and pushed to GHCR**
(`.github/workflows/backend-image.yml`), and the VM only pulls it:

| Event | Image tags pushed |
| --- | --- |
| Push to `main` touching `backend/**` | `latest`, `sha-<short sha>` |
| Manual run (Actions tab, "Backend image", Run workflow) | `sha-<short sha>` (+ `latest` on `main`) |
| Pull request | built only, not pushed |

Image: `ghcr.io/hydrologyrcrec/corn-moisture-backend`

## 1. One-time VM setup

```bash
# Install Docker Engine + compose plugin (Ubuntu/Debian)
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker $USER   # log out and back in afterwards
docker compose version          # should print v2.20+
```

If the VM is RHEL/Rocky/Alma, follow https://docs.docker.com/engine/install/
for your distro instead of the convenience script.

## 2. Get the compose files

The VM needs only `docker-compose.vm.yml`, `nginx/vm.conf` and
`.env.vm.example`; cloning the repo is the simplest way to get them:

```bash
git clone https://github.com/hydrologyrcrec/corn-moisture-assessment.git
cd corn-moisture-assessment/backend
```

## 2b. Log in to GHCR (only if the package is private)

New GHCR packages are private by default. Either make it public
(GitHub, org **Packages** tab, `corn-moisture-backend`, **Package settings**,
**Change visibility**), or log the VM in once:

1. Create a token: GitHub, **Settings → Developer settings → Personal access
   tokens → Tokens (classic)**, scope **`read:packages`** only. The account
   must be able to read the package (an org member with repo access is fine).
   If the org enforces SSO, click **Configure SSO → Authorize** on the token.
2. On the VM:

   ```bash
   echo '<TOKEN>' | docker login ghcr.io -u <github-username> --password-stdin
   ```

   Docker stores the credential in `~/.docker/config.json`, so this is a
   one-time step per VM user. Use `read -s GHCR_TOKEN` first and
   `echo "$GHCR_TOKEN" | ...` if you'd rather keep the token out of your shell
   history.

## 3. Configure

```bash
cp .env.vm.example .env.vm
nano .env.vm      # fill in DB, AWS and CORS values
chmod 600 .env.vm
```

- **Database:** keep the RDS `DATABASE_URL`, or use the bundled Postgres
  (default values in the template point at it).
- **AWS:** S3 holds uploaded images and the model weights, so the VM needs an
  access key with read/write on `S3_BUCKET_NAME`.
- **CORS:** list the web frontend's origin(s) in `FRONTEND_ALLOWED_ORIGINS`.
- **Port:** nginx listens on port 80. Set `HTTP_PORT=8080` (in your shell or
  a `.env` file next to the compose file) if 80 is taken or blocked.

## 4. Pull and start

The image must exist in GHCR first: merge to `main` (or run the workflow
manually) and wait for the "Backend image" Action to go green.

```bash
# External DB (e.g. RDS)
docker compose -f docker-compose.vm.yml pull
docker compose -f docker-compose.vm.yml up -d

# OR: Postgres on the VM
docker compose -f docker-compose.vm.yml --profile localdb pull
docker compose -f docker-compose.vm.yml --profile localdb up -d
```

To run a specific build instead of `latest`, prefix commands with
`IMAGE_TAG=sha-<short sha>` (or put `IMAGE_TAG=...` in a `.env` file next to
the compose file). Tables are
created automatically when the API starts. On a **fresh** database, mark the
existing Alembic migration as applied so future migrations line up:

```bash
docker compose -f docker-compose.vm.yml exec api alembic stamp head
```

## 5. Check it

```bash
docker compose -f docker-compose.vm.yml ps
curl http://localhost/api/wakeup                     # {"status":"ok",...}
docker compose -f docker-compose.vm.yml logs -f api celery
```

From your laptop: `http://<vm-host-or-ip>/docs`. If that times out, the
university firewall is probably blocking the port; ask IT to open it, or test
through an SSH tunnel: `ssh -L 8080:localhost:80 you@vm` then open
`http://localhost:8080/docs`.

Point the frontends at the VM with `NEXT_PUBLIC_API_BASE_URL` (web) and
`EXPO_PUBLIC_API_BASE_URL` (mobile).

## Updating

After the "Backend image" Action finishes for your change:

```bash
git pull                                        # only if compose/nginx files changed
docker compose -f docker-compose.vm.yml pull    # add --profile localdb if used
docker compose -f docker-compose.vm.yml up -d
docker image prune -f
```

Roll back by setting `IMAGE_TAG` to an earlier `sha-...` tag and running
`up -d` again.

## Useful commands

```bash
docker compose -f docker-compose.vm.yml restart api
docker compose -f docker-compose.vm.yml down            # stop (keeps data volumes)
docker compose -f docker-compose.vm.yml exec api alembic upgrade head
```

Containers use `restart: unless-stopped`, so they come back after a VM reboot
as long as the Docker service is enabled (`sudo systemctl enable docker`).

## HTTPS

`nginx/vm.conf` serves plain HTTP. Once the VM has a DNS name reachable from
the internet, add a certificate (Let's Encrypt via certbot, or one issued by
university IT) and a `listen 443 ssl` server block; `nginx/prod.conf` is a
working example. The mobile app will need HTTPS for production builds.
