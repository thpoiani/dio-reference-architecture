FROM node:26-alpine AS build
WORKDIR /app
COPY package.json servidor.mjs regras.mjs healthcheck.mjs ./

FROM gcr.io/distroless/nodejs26-debian13:nonroot
WORKDIR /app
COPY --from=build /app/package.json /app/servidor.mjs /app/regras.mjs /app/healthcheck.mjs ./
USER nonroot:nonroot
EXPOSE 8080
CMD ["servidor.mjs"]
