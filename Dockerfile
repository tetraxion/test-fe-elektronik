# Elektronik frontend (Next.js): install dependencies, build, then run the standalone server without full node_modules.
FROM node:24-alpine AS base
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
# The pnpm version follows the packageManager field in package.json.
RUN corepack enable

# deps stage: only the lockfiles are copied so this layer stays cached until dependencies change.
FROM base AS deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

# build stage: produces .next/standalone (requires output "standalone" in next.config.ts).
FROM base AS build
# NEXT_PUBLIC_* values are baked into the browser bundle at build time, so the API address
# is a build argument: changing it needs a rebuild (make up does that).
ARG NEXT_PUBLIC_API_URL=http://localhost:8080
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN pnpm build

# Final stage: only the build output is carried over, run as the image's built-in non-root user.
FROM node:24-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 HOSTNAME=0.0.0.0 PORT=3000
COPY --from=build --chown=node:node /app/public ./public
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
USER node
EXPOSE 3000
CMD ["node", "server.js"]
