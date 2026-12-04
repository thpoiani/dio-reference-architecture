FROM docker.io/library/node:26-alpine AS build

WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY tsconfig.json ./
COPY src ./src
COPY proto ./proto
RUN npm run build

FROM docker.io/library/node:26-alpine AS production-deps

WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

FROM gcr.io/distroless/nodejs26-debian13:nonroot

WORKDIR /app
ENV NODE_ENV=production
ENV PATH="/nodejs/bin:${PATH}"
COPY --from=production-deps /app/node_modules ./node_modules
COPY package.json ./
COPY --from=build /app/dist ./dist
COPY --from=build /app/proto ./proto
COPY healthcheck.mjs ./
EXPOSE 3000
# O distroless define ENTRYPOINT ["node"]; zerá-lo permite que o healthcheck
# do Compose use CMD ["node", ...] sem duplicar o interpretador.
ENTRYPOINT []
CMD ["node", "--experimental-loader=@opentelemetry/instrumentation/hook.mjs", "--import", "@opentelemetry/auto-instrumentations-node/register", "dist/main.js"]
