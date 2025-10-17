FROM node:20-alpine AS deps
WORKDIR /app
COPY . .
RUN corepack enable && corepack prepare pnpm@9.12.0 --activate
RUN pnpm i --frozen-lockfile || pnpm i

FROM node:20-alpine AS build
WORKDIR /app
COPY --from=deps /app /app
RUN pnpm -w build

FROM node:20-alpine AS run
ENV NODE_ENV=production
WORKDIR /app/apps/web
COPY --from=build /app/apps/web/.next ./.next
COPY --from=build /app/apps/web/package.json ./package.json
COPY --from=build /app/apps/web/node_modules ./node_modules
EXPOSE 3000
CMD ["node", "node_modules/next/dist/bin/next", "start", "-p", "3000"]