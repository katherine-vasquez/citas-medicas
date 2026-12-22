# Backend image (medical appointments REST API)
FROM node:20-slim

# Prisma needs OpenSSL inside the container
RUN apt-get update -y && apt-get install -y --no-install-recommends openssl \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# 1) Dependencies first, to reuse Docker's layer cache
COPY package*.json ./
RUN npm ci --omit=dev

# 2) Prisma schema and generated client
COPY prisma ./prisma
RUN npx prisma generate

# 3) Source code
COPY src ./src
COPY docker-entrypoint.sh ./
RUN chmod +x docker-entrypoint.sh

ENV NODE_ENV=production \
    PORT=3000

# EXPOSE documents the port; docker-compose.yml publishes it with "ports"
EXPOSE 3000

HEALTHCHECK --interval=15s --timeout=5s --start-period=40s --retries=5 \
  CMD node -e "fetch('http://localhost:3000/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

# Runs the migrations, loads the sample data, and starts the API
ENTRYPOINT ["./docker-entrypoint.sh"]
