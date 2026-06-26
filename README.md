# 💬 Advanced Chat App — Learning Project

> **Note:** This is a learning project built during my internship free time.  
> The **chat features are not yet implemented** — the focus of this project was to learn and implement **Docker**, **Nginx as a Reverse Proxy**, and **Local HTTPS setup**.

---

## 📌 What I Learned & Implemented

| Topic | Status |
|---|---|
| Multi-container Docker with Docker Compose | ✅ Done |
| Separate Docker networks for security | ✅ Done |
| Nginx as a Reverse Proxy | ✅ Done |
| HTTP → HTTPS redirect | ✅ Done |
| Local HTTPS with self-signed SSL certificate | ✅ Done |
| Multi-stage Dockerfiles (dev & prod) | ✅ Done |
| Docker healthchecks | ✅ Done |
| Named volumes to share build artifacts | ✅ Done |
| Running Node.js as non-root user in container | ✅ Done |
| Chat features (Socket.IO) | ⏳ Not implemented yet |

---

## 🧱 Tech Stack

### Frontend
- **React 19** with TypeScript
- **Vite** (build tool)
- **Redux Toolkit** (state management)
- **React Router v7**
- **TailwindCSS v4 + DaisyUI**
- **Socket.IO Client** (ready, not wired yet)
- **React Hook Form + Zod** (form validation)

### Backend
- **Node.js + Express v5** with TypeScript
- **MongoDB + Mongoose**
- **Socket.IO** (ready, not wired yet)
- **JWT** (authentication)
- **bcryptjs** (password hashing)
- **Helmet** (security headers)
- **Morgan + Winston** (logging)
- **Zod** (validation)

### Infrastructure
- **Docker + Docker Compose**
- **Nginx** (reverse proxy + static file server)
- **Self-signed SSL** (local HTTPS)

---

## 🗂️ Project Structure

```
adv-chat-app/
├── docker-compose.dev.yml      # Dev environment (hot-reload, ports exposed)
├── docker-compose.prod.yml     # Prod environment (nginx, HTTPS, healthchecks)
├── root.env                    # MongoDB credentials (shared by both compose files)
│
├── frontend/
│   ├── Dockerfile.frontend.dev     # Dev: Vite dev server with hot-reload
│   ├── Dockerfile.frontend.prod    # Prod: builds static files, then exits
│   ├── frontend.env.development
│   ├── frontend.env.production
│   └── src/
│
├── backend/
│   ├── Dockerfile.backend.dev      # Dev: nodemon for hot-reload
│   ├── Dockerfile.backend.prod     # Prod: multi-stage, runs as non-root user
│   ├── backend.env.development
│   ├── backend.env.production
│   └── src/
│
└── nginx/
    ├── nginx.conf              # HTTPS config (used in prod)
    ├── nginx.http.conf         # HTTP-only config (alternative/testing)
    └── certs/
        ├── local.crt           # Self-signed SSL certificate
        └── local.key           # Private key
```

---

## 🐳 Docker — What I Learned

### Docker Compose Basics
Docker Compose lets you define and run **multi-container applications** using a single YAML file. Instead of running `docker run` manually for each service, you describe all services, networks, and volumes in one place.

```bash
# Start dev environment
docker compose -f docker-compose.dev.yml --env-file root.env up --build

# Start prod environment
docker compose -f docker-compose.prod.yml --env-file root.env up --build
```

### Multi-Stage Dockerfiles
I used multi-stage builds to keep production images **small and clean**.

```dockerfile
# Stage 1: Install only prod dependencies
FROM node:24-bookworm-slim AS deps
RUN npm ci --omit=dev

# Stage 2: Build the TypeScript source
FROM node:24-bookworm-slim AS builder
RUN npm ci
RUN npm run build

# Stage 3: Final image — only copy what's needed
FROM node:24-bookworm-slim
COPY --from=deps /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
CMD ["node", "dist/server.js"]
```

**Why?** The final image doesn't include TypeScript, source files, or dev tools — only the compiled JS and production dependencies. Much smaller and more secure.

### Running as Non-Root User
By default Docker containers run as `root`, which is a security risk.

```dockerfile
RUN mkdir -p /app/logs && chown -R node:node /app
USER node  # Switch to the built-in 'node' user
CMD ["node", "dist/server.js"]
```

The `node` Docker image comes with a pre-created `node` user. Running the app as this user means even if someone exploits the app, they don't get root access inside the container.

### Docker Healthchecks
Healthchecks let Docker **know when a service is actually ready**, not just started.

```yaml
# MongoDB healthcheck
healthcheck:
  test: ['CMD-SHELL', 'mongosh --eval "db.runCommand(\"ping\").ok" --quiet']
  interval: 10s
  timeout: 5s
  retries: 5
  start_period: 30s  # Grace period for DB to initialize

# Backend healthcheck
healthcheck:
  test: ['CMD-SHELL', 'node -e "fetch(''http://127.0.0.1:5000/health'').then(r=>process.exit(r.ok?0:1))"']
  interval: 30s
  timeout: 10s
  retries: 5
```

And then services can depend on health — not just container start:

```yaml
depends_on:
  mongo:
    condition: service_healthy   # Wait until mongo is healthy
```

Without this, the backend might start before MongoDB is ready and crash on first DB connection.

---

## 🌐 Docker Networks — Security by Isolation

This was one of my key learnings. I defined **two separate networks**:

```yaml
networks:
  chat-app-network:
    driver: bridge          # Frontend ↔ Backend ↔ Nginx can talk here
  chat-db-network:
    driver: bridge
    internal: true          # ← IMPORTANT: No internet access. DB only!
```

| Service | chat-app-network | chat-db-network |
|---|---|---|
| Frontend | ✅ | ❌ |
| Backend | ✅ | ✅ |
| MongoDB | ❌ | ✅ |
| Nginx | ✅ | ❌ |

**Why `internal: true` on chat-db-network?**  
It means MongoDB has **no internet access at all**. It can only be reached by services in the same network (only the backend). Even if you wanted to connect from outside Docker, you can't — because MongoDB uses `expose` (internal only) instead of `ports` (host-mapped) in prod.

### `expose` vs `ports`
```yaml
# DEV — accessible from your host machine (e.g., MongoDB Compass)
ports:
  - "27017:27017"  # host:container

# PROD — only accessible inside Docker network
expose:
  - "27017"
```

In production, only nginx is exposed to the outside world on ports `80` and `443`. Everything else is internal.

---

## 📦 Named Volumes & Build Artifact Sharing

In production, the frontend doesn't run its own server. It just **builds the static files** and exits. Nginx then serves those files.

```yaml
# docker-compose.prod.yml

frontend:
  command: ["npm", "run", "build"]  # Runs once, then exits
  restart: no                        # Don't restart — it's done its job
  volumes:
    - frontend_build:/app/dist       # Output goes into named volume

nginx:
  volumes:
    - frontend_build:/usr/share/nginx/html:ro  # Nginx reads from same volume
```

The `frontend_build` named volume acts as a **shared folder** between the two containers. The frontend writes to it, nginx reads from it (read-only `:ro`).

```yaml
depends_on:
  frontend:
    condition: service_completed_successfully  # Nginx waits for build to finish
```

---

## 🔀 Nginx as a Reverse Proxy — What I Learned

A **reverse proxy** sits in front of your services and decides where to forward requests. Clients only talk to Nginx — they never directly reach the backend.

```
Browser
  │
  ▼
Nginx (port 443)
  ├── /         →  serves React static files (from /usr/share/nginx/html)
  └── /api/     →  proxy_pass http://backend:5000/api/
```

### The Key Config Block

```nginx
location /api/ {
    proxy_pass http://backend:5000/api/;  # Forward to backend container
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;    # Needed for WebSocket
    proxy_set_header Connection 'upgrade';     # Needed for WebSocket
    proxy_set_header Host $host;
    proxy_cache_bypass $http_upgrade;
}
```

**`http://backend:5000`** — `backend` here is the **Docker service name**, which Docker resolves internally via DNS. Containers on the same network can reach each other by service name.

### WebSocket Headers
The `Upgrade` and `Connection` headers are required for **WebSocket connections** (which Socket.IO uses for real-time chat). Without them, WebSocket upgrades from HTTP → WS would fail.

### SPA Routing
```nginx
location / {
    try_files $uri /index.html;
}
```
This handles client-side routing for React. If someone visits `/chat/room/123`, nginx first checks if a file exists, doesn't find one, and falls back to `index.html` — letting React Router handle the route.

### Rate Limiting (Defined, Ready to Apply)
```nginx
# Zones defined in http block
limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;   # 10 req/sec per IP
limit_req_zone $binary_remote_addr zone=auth:10m rate=5r/m;   # 5 req/min per IP for auth

# Would be applied in location blocks like:
# limit_req zone=api burst=20 nodelay;
# limit_req zone=auth burst=3 nodelay;
```

### Gzip Compression
```nginx
gzip on;
gzip_vary on;
gzip_comp_level 6;
gzip_types text/plain text/css application/json application/javascript;
```
Compresses responses before sending. JS/CSS files can shrink by 60–80%, making the app load faster.

---

## 🔒 Local HTTPS with Self-Signed Certificate

### Why HTTPS on localhost?
- Some browser APIs (like `navigator.geolocation`, `Clipboard API`, `Service Workers`) require HTTPS even on localhost.
- It's closer to a real production environment.
- WebSockets in the browser over `wss://` (secure WebSocket) require HTTPS.

### How I Generated the Certificate
```bash
openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
  -keyout nginx/certs/local.key \
  -out nginx/certs/local.crt \
  -subj "/C=IN/ST=Local/L=Local/O=Dev/CN=localhost"
```

| Flag | Meaning |
|---|---|
| `-x509` | Generate a self-signed cert (not a CSR) |
| `-nodes` | No password on the private key |
| `-days 365` | Valid for 1 year |
| `-newkey rsa:2048` | Generate new 2048-bit RSA key |
| `-subj "/CN=localhost"` | Common Name is `localhost` |

### HTTP → HTTPS Redirect
```nginx
# Server block 1: catches HTTP
server {
    listen 80;
    server_name localhost;
    return 301 https://$host$request_uri;  # Permanent redirect to HTTPS
}

# Server block 2: handles HTTPS
server {
    listen 443 ssl;
    server_name localhost;

    ssl_certificate     /etc/nginx/certs/local.crt;
    ssl_certificate_key /etc/nginx/certs/local.key;

    # ... rest of config
}
```

`301` is a **permanent redirect**. The browser remembers it and will go directly to HTTPS next time.

### Mounting Certs into Nginx Container
```yaml
volumes:
  - ./nginx/certs:/etc/nginx/certs:ro   # :ro = read-only, container can't modify certs
```

**Self-signed vs CA-signed:**  
- Self-signed: Generated yourself. Browser shows "Not Secure" warning — you click "proceed anyway". Fine for local dev.
- CA-signed (e.g., Let's Encrypt): Trusted by browsers. Used in actual production deployments.

---

## 🏃 How to Run

### Prerequisites
- Docker Desktop installed
- (For HTTPS) SSL certs already exist in `nginx/certs/` (committed in repo for learning purposes)

### Development (with hot-reload)
```bash
# Copy and configure env
cp root.env.example root.env  # edit with your values

# Start all services
docker compose -f docker-compose.dev.yml --env-file root.env up --build

# Access
# Frontend: http://localhost:5173
# Backend:  http://localhost:5000
# MongoDB:  localhost:27017 (use MongoDB Compass)
```

### Production (with Nginx + HTTPS)
```bash
docker compose -f docker-compose.prod.yml --env-file root.env up --build

# Access
# http://localhost   → auto-redirects to https://localhost
# https://localhost  → React app served by Nginx
# https://localhost/api/ → proxied to backend
```

> ⚠️ Browser will show a "self-signed certificate" warning on HTTPS. Click "Advanced → Proceed to localhost". This is expected for local self-signed certs.

---

## 🔧 Environment Variables

### `root.env` (root level — for MongoDB credentials)
```env
MONGO_USER=admin
MONGO_PASSWORD=your_secure_password
DB_NAME=CHAT_DB
```
This is injected into `docker-compose` via `--env-file root.env` and used to build the MongoDB connection string:
```
mongodb://admin:password@mongo:27017/CHAT_DB?authSource=admin
```

### `backend/backend.env.development`
```env
PORT=5000
NODE_ENV=development
CLIENT_ORIGIN=http://frontend:5173
JWT_SECRET=thisissecretforjwt
JWT_EXPIRES_IN=7d
```

### `frontend/frontend.env.development`
```env
VITE_API_URL=http://localhost:5000
```

---

## 🏗️ Architecture Diagram

```
                        ┌─────────────────────────────────────┐
                        │         Docker Host (your PC)        │
                        │                                      │
  Browser               │  ┌──────────────────────────────┐   │
    │                   │  │      chat-app-network         │   │
    │  :80 / :443       │  │                              │   │
    └──────────────────►│  │  ┌─────────┐   ┌─────────┐  │   │
                        │  │  │  Nginx  │──►│ Backend │  │   │
                        │  │  │  :443   │   │  :5000  │  │   │
                        │  │  │         │   └────┬────┘  │   │
                        │  │  │ /       │        │       │   │
                        │  │  │ serves  │        │ chat-db-network
                        │  │  │ static  │   ┌────▼────┐  │   │
                        │  │  │ files   │   │  Mongo  │  │   │
                        │  │  └─────────┘   │ :27017  │  │   │
                        │  │                │(internal│  │   │
                        │  │                │  only)  │  │   │
                        │  │                └─────────┘  │   │
                        │  └──────────────────────────────┘   │
                        └─────────────────────────────────────┘
```

---

## 📚 Key Concepts Summary

| Concept | What it means in this project |
|---|---|
| **Reverse Proxy** | Nginx receives all traffic; clients never talk to backend directly |
| **Docker Network isolation** | DB is on an `internal` network — no outside access possible |
| **`expose` vs `ports`** | `expose` = container-to-container only; `ports` = host access |
| **Multi-stage build** | Separate stages for deps, build, and final — keeps image lean |
| **Named volumes** | Share build output (React dist) between frontend builder and Nginx |
| **Healthchecks** | Services wait for dependencies to be truly ready before starting |
| **Self-signed cert** | Browser-trusted HTTPS on localhost without a domain/CA |
| **301 redirect** | Permanent HTTP → HTTPS redirect handled at the Nginx level |
| **`internal: true` network** | Docker network with no external routing — pure isolation |
| **`USER node`** | Non-root user inside container — security best practice |

---

*This project was built as a learning exercise during internship to understand production-grade Docker and Nginx patterns.*
