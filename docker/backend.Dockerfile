FROM node:22-alpine

ENV NODE_ENV=production
WORKDIR /app

COPY backend/package*.json ./
RUN npm ci --omit=dev

COPY --chown=node:node backend/src ./src
COPY --chown=node:node backend/migrations ./migrations

USER node
EXPOSE 3006

CMD ["node", "src/server.js"]
