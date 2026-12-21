# Combined production Dockerfile for Render (Node.js Backend + Python FastAPI AI Service)
# Build context: repository root

FROM node:20-slim

# Install Python, OpenSSL (required by Prisma), and certificates
RUN apt-get update && apt-get install -y --no-install-recommends \
    python3 \
    python3-venv \
    python3-pip \
    openssl \
    ca-certificates \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# 1. Set up Python virtual environment and install AI service dependencies
ENV VIRTUAL_ENV=/opt/venv
RUN python3 -m venv $VIRTUAL_ENV
ENV PATH="$VIRTUAL_ENV/bin:$PATH"

COPY ai-service/requirements.txt ./ai-service/requirements.txt
RUN pip install --no-cache-dir --upgrade pip \
  && pip install --no-cache-dir -r ./ai-service/requirements.txt

# 2. Install backend dependencies and build TypeScript
COPY backend/package*.json ./backend/
RUN npm --prefix ./backend install --legacy-peer-deps

COPY backend/prisma ./backend/prisma/
RUN cd ./backend && npx --no-install prisma generate

# 3. Copy application sources
COPY ai-service ./ai-service
COPY backend ./backend
RUN npm --prefix ./backend run build

# 4. Copy combined startup script (strip CRLF in case checked out on Windows)
COPY start-combined.sh /app/start-combined.sh
RUN sed -i 's/\r$//' /app/start-combined.sh && chmod +x /app/start-combined.sh

ENV NODE_ENV=production
ENV AI_SERVICE_URL=http://127.0.0.1:8000

EXPOSE 5000

CMD ["/app/start-combined.sh"]
