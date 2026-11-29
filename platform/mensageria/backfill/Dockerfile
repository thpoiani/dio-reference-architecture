FROM docker.io/library/node:26-alpine AS build

WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

FROM gcr.io/distroless/nodejs26-debian13:nonroot

WORKDIR /app
ENV PATH="/nodejs/bin:${PATH}"
COPY --from=build /app/node_modules ./node_modules
COPY publicar.mjs ./
ENTRYPOINT []
CMD ["node", "publicar.mjs"]
