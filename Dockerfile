FROM node:22-slim AS deps

RUN apt-get update && apt-get install -y --no-install-recommends \
    libc6-dev \
    openssl

WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

RUN npm install -g prisma@6.6.0

FROM node:22-slim AS builder
RUN apt-get update && apt-get install -y --no-install-recommends \
    openssl \
    libssl-dev \
    && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

ARG DATABASE_URL
ARG NEXTAUTH_URL
ARG NEXTAUTH_SECRET
ARG ENCRYPTION_KEY
ARG MAILGUN_API_KEY
ARG MAILGUN_DOMAIN
ARG GOOGLE_CLIENT_ID
ARG GOOGLE_CLIENT_SECRET
ARG OPENAI_API_KEY
ARG MCP_SERVER_URL
ARG NEXT_PUBLIC_GOOGLE_ANALYTICS_ID

ENV DATABASE_URL=$DATABASE_URL \
    NEXTAUTH_URL=$NEXTAUTH_URL \
    NEXTAUTH_SECRET=$NEXTAUTH_SECRET \
    ENCRYPTION_KEY=$ENCRYPTION_KEY \
    MAILGUN_API_KEY=$MAILGUN_API_KEY \
    MAILGUN_DOMAIN=$MAILGUN_DOMAIN \
    GOOGLE_CLIENT_ID=$GOOGLE_CLIENT_ID \
    GOOGLE_CLIENT_SECRET=$GOOGLE_CLIENT_SECRET \
    OPENAI_API_KEY=$OPENAI_API_KEY \
    MCP_SERVER_URL=$MCP_SERVER_URL \
    NEXT_PUBLIC_GOOGLE_ANALYTICS_ID=$NEXT_PUBLIC_GOOGLE_ANALYTICS_ID


RUN npm run db:generate
RUN npm run build

FROM node:22-slim AS runner
WORKDIR /app

ENV NODE_ENV production
RUN apt-get update && apt-get install -y --no-install-recommends \
    libc6 \
    libstdc++6 \
    libgcc-s1 \
    openssl \
    libssl3 \
    && rm -rf /var/lib/apt/lists/*

# TSX to run seed scripts
RUN npm install -g tsx

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

RUN mkdir -p /app/.npm && chown -R nextjs:nodejs /app/.npm

COPY --from=builder /app/next.config.ts ./
COPY --from=builder /app/public ./public
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/package.json ./package.json


COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

RUN chown -R nextjs:nodejs /app

USER nextjs

EXPOSE 3000

ENV PORT 3000

COPY docker-entrypoint.sh ./

CMD ["node", "server.js"]

ENTRYPOINT ["sh", "/app/docker-entrypoint.sh"]
