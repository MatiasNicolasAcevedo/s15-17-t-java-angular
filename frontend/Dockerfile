# Imagen del front, la misma para local y producción: nginx sirve la app y le pasa /v1/api al back,
# así el navegador ve un solo origen y la imagen sirve en cualquier dirección. Variables: docs/DEPLOY.md
FROM node:24.24.0-alpine3.25 AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
ARG VITE_API_URL=/v1/api
ARG VITE_DEMO_ACCOUNTS=false
ENV VITE_API_URL=$VITE_API_URL VITE_DEMO_ACCOUNTS=$VITE_DEMO_ACCOUNTS
RUN npm run build

# Corre como el usuario nginx (101), no como root
FROM nginxinc/nginx-unprivileged:1.30.6-alpine3.24
COPY nginx.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html
ENV PORT=8080 API_HOST=server:8080 NGINX_ENTRYPOINT_LOCAL_RESOLVERS=1
EXPOSE 8080
HEALTHCHECK --interval=5s --timeout=3s --start-period=10s --retries=5 \
  CMD wget -qO /dev/null "http://127.0.0.1:$PORT/" || exit 1
