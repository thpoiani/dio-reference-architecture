FROM docker.io/library/node:26-alpine AS build

WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && mkdir -p /app/node_modules

FROM gcr.io/distroless/nodejs26-debian13:nonroot

WORKDIR /app
ENV PATH="/nodejs/bin:${PATH}"
COPY --from=build /app/node_modules ./node_modules
COPY verify.mjs ./
ENTRYPOINT []
CMD ["node", "verify.mjs"]
