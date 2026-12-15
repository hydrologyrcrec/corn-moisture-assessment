# Deploying the backend on a Linux VM with Docker

This runs the FastAPI API, the Celery worker, Redis and an nginx reverse
proxy on one VM using `docker-compose.vm.yml`. The image is built on the VM,
so no container registry is needed. PostgreSQL can either stay external
(e.g. AWS RDS) or run on the VM with `--profile localdb`.

## 1. One-time VM setup

```bash
# Install Docker Engine + compose plugin (Ubuntu/Debian)
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker $USER   # log out and back in afterwards
docker compose version          # should print v2.20+
```

If the VM is RHEL/Rocky/Alma, follow https://docs.docker.com/engine/install/
for your distro instead of the convenience script.

## 2. Get the code

```bash
git clone https://github.com/hydrologyrcrec/corn-moisture-assessment.git
cd corn-moisture-assessment/backend
```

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

## 4. Build and start

```bash
# External DB (e.g. RDS)
docker compose -f docker-compose.vm.yml up -d --build

# OR: Postgres on the VM
docker compose -f docker-compose.vm.yml --profile localdb up -d --build
```

The first build downloads CPU PyTorch and takes several minutes. Tables are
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

```bash
git pull
docker compose -f docker-compose.vm.yml up -d --build   # add --profile localdb if used
docker image prune -f
```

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
