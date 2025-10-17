FROM node:20-alpine AS base
WORKDIR /app
COPY . .
RUN corepack enable && corepack prepare pnpm@9.12.0 --activate
RUN pnpm i --frozen-lockfile || pnpm i
RUN pnpm -w build
WORKDIR /app/services/compute-orchestrator
CMD ["node", "dist/index.js"]