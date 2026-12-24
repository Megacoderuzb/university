FROM node:22-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
RUN npm ci -w @uzswlu/api --include-workspace-root
COPY apps/api apps/api
RUN npm run build -w @uzswlu/api
RUN rm -rf node_modules apps/api/node_modules && npm ci --omit=dev -w @uzswlu/api

FROM node:22-bookworm-slim
ENV NODE_ENV=production UPLOAD_DIR=/data/uploads
WORKDIR /app
COPY --from=build /app ./
RUN mkdir -p /data/uploads && chown -R node:node /data
USER node
WORKDIR /app/apps/api
EXPOSE 4000
CMD ["sh", "-c", "node dist/src/db/migrate.js && exec node dist/src/main.js"]
