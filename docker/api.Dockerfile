# syntax=docker/dockerfile:1.7
# API image. Build from the repo root:
#   docker build -f docker/api.Dockerfile -t web-tool-api .

# Base image pinned by digest (multi-arch manifest list).
ARG NODE_IMAGE=node:24.22.3-alpine3.24@sha256:116b800c3754b440ee0aa3ed2f20f5bf3d99a554bfd9adeea09ea8017f6e85f5

# ---------------------------------------------------------------------------------------------
# Build: install the workspace, bundle the API (apps/api/scripts/build.js), then install the
# production dependencies only in their own folder.
# ---------------------------------------------------------------------------------------------
FROM ${NODE_IMAGE} AS app
ARG PNPM_VERSION=12.23.0
ENV CI=true
RUN npm install -g "pnpm@${PNPM_VERSION}"

WORKDIR /repo
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc tsconfig.json ./
# Every workspace manifest, so the frozen lockfile matches (only the API's deps are installed).
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
COPY packages/config/package.json packages/config/
COPY packages/types/package.json packages/types/
RUN pnpm install --frozen-lockfile --ignore-scripts --filter @starter/api...

COPY packages packages
COPY apps/api apps/api
RUN pnpm --filter @starter/api build

RUN mkdir -p /prod/apps/api /prod/apps/web \
 && cp package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc /prod/ \
 && cp apps/api/package.json /prod/apps/api/ \
 && cp apps/web/package.json /prod/apps/web/ \
 && for p in config types; do mkdir -p /prod/packages/$p && cp packages/$p/package.json /prod/packages/$p/; done \
 && cd /prod \
 && pnpm install --frozen-lockfile --prod --ignore-scripts --no-optional --filter @starter/api

# ---------------------------------------------------------------------------------------------
# Runtime: Node and the bundle. Runs as the unprivileged `node` user; only the jobs folder and
# /tmp need to be writable.
# ---------------------------------------------------------------------------------------------
FROM ${NODE_IMAGE} AS runtime
RUN apk add --no-cache tini

WORKDIR /app
COPY --from=app /prod/node_modules node_modules
COPY --from=app /prod/apps/api/node_modules apps/api/node_modules
COPY --from=app /repo/apps/api/package.json apps/api/package.json
COPY --from=app /repo/apps/api/dist apps/api/dist

ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=4000 \
    STORAGE_LOCAL_DIR=/var/lib/web-tool/jobs

RUN mkdir -p /var/lib/web-tool/jobs && chown node:node /var/lib/web-tool/jobs
USER node
WORKDIR /app/apps/api
EXPOSE 4000
HEALTHCHECK --interval=10s --timeout=3s --start-period=10s --retries=5 \
  CMD wget -q -O /dev/null http://127.0.0.1:4000/v1/health || exit 1
ENTRYPOINT ["/sbin/tini", "--"]
CMD ["node", "dist/server.js"]
