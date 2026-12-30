# =============================================================================
# Dockerfile for OpenEPCIS Profile Checker (Nuxt 4)
# =============================================================================
# Multi-stage build: full Node image to build, distroless Node image to run.
# Base images are pinned by digest; bump tag and digest together.

# Build stage (Debian 13, same glibc as the runtime image; better-sqlite3 is native)
FROM node:24-trixie-slim@sha256:fc3d17e5f2086c620cceb5410af6a7b1e44e6e3079865fbd991101784c896fe6 AS builder

# Install pnpm
RUN corepack enable

WORKDIR /app

# Copy package + workspace config (pnpm-workspace.yaml carries allowBuilds and overrides, needed before install)
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./

# Install dependencies
RUN pnpm install --frozen-lockfile

# Copy source code
COPY . .

# Build the application
RUN pnpm run build

# Production stage: distroless Node 24 (no shell, no package manager, no npm), runs as uid 65532
FROM gcr.io/distroless/nodejs24-debian13:nonroot@sha256:5fdb66b60fd1637afb585b529db7d4a3c58df77d6deecae93e6fb918844497fe AS runner

WORKDIR /app

# Copy the self-contained Nitro output from the builder
COPY --from=builder --chown=65532:65532 /app/.output /app/.output

USER 65532:65532

# Expose port (Nuxt default is 3000)
EXPOSE 3000

# Set environment variables
ENV HOST=0.0.0.0
ENV PORT=3000
ENV NODE_ENV=production

# Health check (the image entrypoint is node)
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
    CMD ["/nodejs/bin/node", "-e", "fetch('http://localhost:3000/').then((r)=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"]

# Start the application (entrypoint is /nodejs/bin/node)
CMD [".output/server/index.mjs"]
