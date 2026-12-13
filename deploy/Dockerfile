FROM node:22-bookworm-slim AS build
WORKDIR /app
RUN chown node:node /app
USER node
ENV NEXT_TELEMETRY_DISABLED=1
COPY --chown=node:node package.json package-lock.json ./
RUN npm ci --no-fund --no-audit
COPY --chown=node:node next.config.ts tsconfig.json ./
COPY --chown=node:node src/ src/
COPY --chown=node:node content/ content/
COPY --chown=node:node public/ public/
ARG HOME_URL
ENV HOME_URL=$HOME_URL
RUN test -n "$HOME_URL" && npm run build && rm -rf .next/cache

FROM node:22-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 WEBMENTIONS_LIVE=1
ARG HOME_URL
ENV HOME_URL=$HOME_URL
COPY --from=build /app/package.json /app/next.config.ts /app/tsconfig.json ./
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/public ./public
COPY --from=build /app/src/fonts ./src/fonts
COPY --from=build /app/content ./content
COPY --from=build --chown=node:node /app/.next ./.next
USER node
EXPOSE 3000
CMD ["node", "node_modules/next/dist/bin/next", "start", "-H", "0.0.0.0", "-p", "3000"]
