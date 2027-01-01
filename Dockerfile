FROM node:22-bookworm-slim AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1 CYPRESS_INSTALL_BINARY=0
COPY package*.json ./
RUN npm ci --no-audit --no-fund
COPY tsconfig.json next.config.ts postcss.config.mjs ./
COPY src src
COPY public public
ARG NEXT_PUBLIC_API_URL
ARG NEXT_PUBLIC_RECAPTCHA_SITE_KEY
ARG NEXT_PUBLIC_GA_ID
ARG NEXT_PUBLIC_CARTO_API_KEY
ENV NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL} DOCKER_STANDALONE=1
RUN test -n "$NEXT_PUBLIC_API_URL" && npm run build

FROM node:22-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build /app/.next/static .next/static
COPY --from=build /app/public public
USER node
EXPOSE 3000
CMD ["node","server.js"]
