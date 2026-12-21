#!/bin/bash
set -e

echo "[COMBINED] Syncing Prisma schema..."
(cd /app/backend && npx --no-install prisma db push --skip-generate)

echo "[COMBINED] Starting AI Service (FastAPI) on 127.0.0.1:8000..."
(cd /app/ai-service && uvicorn main:app --host 127.0.0.1 --port 8000) &
AI_PID=$!

echo "[COMBINED] Starting Backend API (Express) on port ${PORT:-5000}..."
(cd /app/backend && node dist/server.js) &
BACKEND_PID=$!

cleanup() {
  echo "[COMBINED] Shutting down services..."
  kill -TERM "$AI_PID" "$BACKEND_PID" 2>/dev/null || true
  wait "$AI_PID" "$BACKEND_PID" 2>/dev/null || true
}

trap cleanup INT TERM

# Exit if either process dies so Render can restart the container
wait -n "$AI_PID" "$BACKEND_PID" 2>/dev/null || wait "$BACKEND_PID"
EXIT_CODE=$?
cleanup
exit "$EXIT_CODE"
