# syntax=docker/dockerfile:1

# ---- build: compile the Vite app -------------------------------------------
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# Empty by default: the browser calls same-origin /api, which nginx proxies
# to the API container. Set only if the API lives on another origin.
ARG VITE_API_BASE=""
ENV VITE_API_BASE=$VITE_API_BASE
RUN npm run build

# ---- serve: static files + /api reverse proxy, as a non-root user -----------
FROM nginxinc/nginx-unprivileged:stable-alpine AS runtime
# Rendered into /etc/nginx/conf.d/default.conf at container start.
ENV API_UPSTREAM=api:4000
COPY nginx.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html

USER nginx
EXPOSE 8080

HEALTHCHECK --interval=15s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:8080/healthz || exit 1
