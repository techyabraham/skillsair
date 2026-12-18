FROM node:20-alpine AS deps
WORKDIR /app
# Retry dropped registry connections instead of failing the deployment.
ENV npm_config_fetch_retries=5 \
    npm_config_fetch_retry_mintimeout=20000 \
    npm_config_fetch_retry_maxtimeout=120000 \
    npm_config_maxsockets=6
COPY package.json package-lock.json ./
# Keep downloaded packages between builds (BuildKit cache) and retry the whole install:
# the server's link to the npm registry sometimes drops a download, and a retry then only
# fetches what is still missing.
RUN --mount=type=cache,target=/root/.npm,sharing=locked \
    for attempt in 1 2 3; do npm ci --prefer-offline && exit 0; \
      echo "npm ci failed (attempt $attempt of 3), retrying in 20s"; sleep 20; done; exit 1

FROM node:20-alpine AS builder
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
# NEXT_PUBLIC_* values are inlined into the browser bundle at build time, so they must be
# provided as build arguments (Coolify: mark them "Build Variable"). Never put secrets here.
ARG NEXT_PUBLIC_SITE_URL=https://skillsair.com
ARG NEXT_PUBLIC_GA_ID=
ARG NEXT_PUBLIC_META_PIXEL_ID=
ARG NEXT_PUBLIC_FEATURE_LAPTOP_SUPPORT=true
ARG NEXT_PUBLIC_APP_ENV=production
ARG NEXT_PUBLIC_VAT_RATE=
# Support chat (Chatwoot). Both are public; the widget stays off while either is empty.
ARG NEXT_PUBLIC_CHATWOOT_URL=
ARG NEXT_PUBLIC_CHATWOOT_WEBSITE_TOKEN=
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL \
    NEXT_PUBLIC_GA_ID=$NEXT_PUBLIC_GA_ID \
    NEXT_PUBLIC_META_PIXEL_ID=$NEXT_PUBLIC_META_PIXEL_ID \
    NEXT_PUBLIC_FEATURE_LAPTOP_SUPPORT=$NEXT_PUBLIC_FEATURE_LAPTOP_SUPPORT \
    NEXT_PUBLIC_APP_ENV=$NEXT_PUBLIC_APP_ENV \
    NEXT_PUBLIC_VAT_RATE=$NEXT_PUBLIC_VAT_RATE \
    NEXT_PUBLIC_CHATWOOT_URL=$NEXT_PUBLIC_CHATWOOT_URL \
    NEXT_PUBLIC_CHATWOOT_WEBSITE_TOKEN=$NEXT_PUBLIC_CHATWOOT_WEBSITE_TOKEN
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
# Listen on all interfaces inside the container (Docker sets HOSTNAME to the container id).
ENV HOSTNAME=0.0.0.0

RUN addgroup --system --gid 1001 nodejs && adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

USER nextjs
EXPOSE 3000
CMD ["node", "server.js"]
