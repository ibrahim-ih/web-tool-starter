#!/usr/bin/env bash
# Smoke tests of the API image (CI job "docker"): runs against `docker compose up`, sends a job
# through the queue, downloads its result and checks the hardening of the container.
#   docker/smoke-test.sh [api-url]
set -euo pipefail

API="${1:-http://localhost:4000}"
COMPOSE=(docker compose -f "$(dirname "$0")/docker-compose.yml")
FAILED=0

pass() { printf '  \033[32mok\033[0m   %s\n' "$*"; }
fail() { printf '  \033[31mFAIL\033[0m %s\n' "$*"; FAILED=1; }

echo "Waiting for $API/v1/health"
for _ in $(seq 1 60); do
  curl -fsS "$API/v1/health" > /dev/null 2>&1 && break
  sleep 2
done
curl -fsS "$API/v1/health"; echo

echo "Job flow"
JOB="$(curl -fsS -X POST "$API/v1/jobs" -H 'content-type: application/json' \
  -d '{"task":"text-stats","input":{"text":"Hello world"}}' | jq -r .jobId)"
[ -n "$JOB" ] && [ "$JOB" != null ] && pass "job queued ($JOB)" || fail "no job id"
STATUS=""
for _ in $(seq 1 50); do
  VIEW="$(curl -fsS "$API/v1/jobs/$JOB")"
  STATUS="$(echo "$VIEW" | jq -r .status)"
  [ "$STATUS" = done ] || [ "$STATUS" = error ] && break
  sleep 0.2
done
[ "$STATUS" = done ] && pass "job done" || fail "job status: $STATUS"
URL="$(echo "$VIEW" | jq -r .result.url)"
WORDS="$(curl -fsS "$API$URL" | jq -r .words)"
[ "$WORDS" = 2 ] && pass "result downloaded" || fail "result words = $WORDS"
[ "$(curl -s -o /dev/null -w '%{http_code}' -X DELETE "$API/v1/jobs/$JOB")" = 204 ] \
  && pass "job deleted" || fail "delete"

echo "Hardening"
[ "$("${COMPOSE[@]}" exec -T api id -u)" != 0 ] && pass "runs as non-root" || fail "runs as root"
"${COMPOSE[@]}" exec -T api sh -c 'touch /app/x 2>/dev/null' && fail "filesystem writable" \
  || pass "read-only filesystem"

exit "$FAILED"
