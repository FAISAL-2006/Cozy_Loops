#multistage build
FROM node:22-alpine AS builder

WORKDIR /app
#layer caching
COPY package*.json ./
#BuildKit caching --mount=type=cache, npm ci-reproducible dependency installation
RUN --mount=type=cache,target=/root/.npm \
    npm ci

COPY . .

RUN npm run build

FROM node:22-alpine AS production

WORKDIR /app
#Environment configuration
ENV NODE_ENV=production
ENV PORT=5000

COPY package*.json ./
#--omit-dev - production dependencies
RUN --mount=type=cache,target=/root/.npm \
    npm ci --omit=dev

#--chown=node:node -File Ownership
#COPY --from-builder=> Artifact transfer (see above) [1st from] 
COPY --from=builder --chown=node:node \
    /app/dist ./dist

#User - least privilege
USER node

EXPOSE 5000

#Health check monitoring , 127.0.0.1-loop back interface, is it(node.js) alive on port 5000?
HEALTHCHECK --interval=30s --timeout=5s \
    --start-period=20s --retries=3 \
    CMD node -e "fetch('http://127.0.0.1:5000/health').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

#Process execution    
CMD ["node", "dist/server.js"]