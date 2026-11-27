FROM docker.io/library/node:24-alpine

WORKDIR /app
COPY verify.mjs ./
USER node
CMD ["node", "verify.mjs"]
