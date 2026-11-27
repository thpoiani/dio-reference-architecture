FROM docker.io/library/node:24-alpine

WORKDIR /app
COPY platform/verify/package.json platform/verify/package-lock.json ./
RUN npm ci --omit=dev
COPY platform/verify/verify.mjs ./
COPY services/catalogo/proto ./proto
USER node
CMD ["node", "verify.mjs"]
