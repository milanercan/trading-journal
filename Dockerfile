# syntax=docker/dockerfile:1

# ---- deps: install dependencies -------------------------------------------
# Same Node major as in local development. Alpine keeps the image small; the
# native packages (sharp, SWC, Tailwind) all ship prebuilt musl binaries.
FROM node:24-alpine AS deps
WORKDIR /app

# Only the files that decide what gets installed, so that a change in src/
# doesn't trigger a new install.
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

# Installs the pnpm version pinned in package.json ("packageManager").
RUN corepack enable pnpm && corepack install

# The cache mount keeps downloaded packages between builds, outside the image.
RUN --mount=type=cache,id=pnpm,target=/pnpm/store \
    pnpm install --frozen-lockfile --store-dir=/pnpm/store

# ---- builder: create the production build ---------------------------------
FROM deps AS builder

# What may be copied here is decided by .dockerignore.
COPY . .

# NEXT_PUBLIC_* values are written into the JavaScript during the build. They
# are public by design: every visitor's browser receives them. Secrets such as
# ANTHROPIC_API_KEY must never become a build argument.
ARG NEXT_PUBLIC_SUPABASE_URL
ARG NEXT_PUBLIC_SUPABASE_ANON_KEY

RUN pnpm build

# ---- runner: the image that is actually started ---------------------------
FROM node:24-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000
# Listen on all interfaces. On localhost only, the port mapping can't reach it.
ENV HOSTNAME=0.0.0.0

# The standalone output contains server.js and only the node_modules it needs.
# public/ and .next/static are not part of it and have to be copied as well.
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public

# The code belongs to root and is read-only for the app. Next.js only needs to
# write to its cache.
RUN mkdir -p .next/cache && chown node:node .next/cache

USER node
EXPOSE 3000

CMD ["node", "server.js"]
