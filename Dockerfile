FROM node:22-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production PORT=8080 HOLOCARNET_MODE=demo
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund
COPY api/ ./api/
COPY lib/ ./lib/
COPY dev/patch-pawnote.mjs ./dev/patch-pawnote.mjs
RUN node dev/patch-pawnote.mjs
COPY public/ ./public/
COPY server.mjs ./
USER node
EXPOSE 8080
CMD ["node", "server.mjs"]
