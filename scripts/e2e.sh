#!/usr/bin/env bash
# Pruebas de punta a punta: compila back y front, los levanta con una base nueva y los datos de demo, y corre Playwright.
# Usa puertos y base propios: no toca los datos de desarrollo y borra los suyos al terminar.
# Uso: ./scripts/e2e.sh [--keep | --demo] [opciones de Playwright]
#      E2E_BROWSER=firefox|webkit ./scripts/e2e.sh   otro navegador (por defecto, chromium)
#      --keep   deja la app levantada hasta Ctrl+C, para repetir pruebas con `npx playwright test` desde e2e/
#      --demo   la demo online: los mismos recorridos contra el front solo, sin Docker ni back
# Reporte en e2e/playwright-report/; logs en .verify-logs/e2e-*.log.
set -uo pipefail

KEEP=0 DEMO=0
case "${1:-}" in
  --keep) KEEP=1; shift ;;
  --demo) DEMO=1; shift ;;
  -h|--help) sed -n 2,8p "$0"; exit 0 ;;
esac

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SERVER_DIR="$ROOT/backend/coworkProject"
E2E_DIR="$ROOT/e2e"
LOGS="$ROOT/.verify-logs"; mkdir -p "$LOGS"
SERVER_PORT=8090 CLIENT_PORT=4173
export DB_PORT=5433
API="http://localhost:$SERVER_PORT/v1/api"
compose() { docker compose -p woodwork-e2e -f "$ROOT/docker-compose.yml" "$@"; }
fail() { echo "e2e: ❌ $1 (log: .verify-logs/$2)"; tail -8 "$LOGS/$2"; exit 1; }

install_e2e() {
  (cd "$E2E_DIR" && npm ci --no-audit --no-fund && npm run typecheck) >"$LOGS/e2e-install.log" 2>&1 || fail "e2e/" e2e-install.log
  # Con PLAYWRIGHT_BROWSERS_PATH definido, el entorno ya trae el navegador
  if [ -z "${PLAYWRIGHT_BROWSERS_PATH:-}" ]; then
    (cd "$E2E_DIR" && npx playwright install "${E2E_BROWSER:-chromium}") >>"$LOGS/e2e-install.log" 2>&1 || fail "navegador" e2e-install.log
  fi
}
build_client() { # argumentos de npm
  (cd "$ROOT/frontend" && { [ -d node_modules ] || npm ci --no-audit --no-fund; } && npm run "$@") \
    >"$LOGS/e2e-client-build.log" 2>&1 || fail "front" e2e-client-build.log
}

if [ $DEMO -eq 1 ]; then
  echo "e2e: instalando y compilando la demo..."
  install_e2e
  build_client build:demo
  cd "$E2E_DIR" && exec npm run test:demo -- "$@"
fi

docker info >/dev/null 2>&1 || { echo "e2e: ❌ Docker no responde"; exit 1; }
# Sin esto, las pruebas podrían correr contra lo que quedó de otra corrida
for port in $SERVER_PORT $CLIENT_PORT; do
  curl -s -o /dev/null "http://localhost:$port" && { echo "e2e: ❌ el puerto $port está ocupado"; exit 1; }
done

set -m  # cada proceso en segundo plano queda en su propio grupo: se puede cortar el árbol completo
PIDS=()
finish() {
  local rc=$?
  trap - INT TERM EXIT
  for pid in ${PIDS[@]+"${PIDS[@]}"}; do kill -- "-$pid" 2>/dev/null; done
  wait 2>/dev/null
  compose down -v >"$LOGS/e2e-down.log" 2>&1 || echo "e2e: ⚠️ no se pudo borrar la base (log: .verify-logs/e2e-down.log)"
  exit $rc
}
trap finish EXIT
trap 'exit 130' INT TERM

wait_for() { # dirección, log
  for _ in $(seq 90); do
    curl -fs -o /dev/null "$1" && return
    kill -0 "$!" 2>/dev/null || break
    sleep 1
  done
  fail "no respondió $1" "$2"
}

echo "e2e: instalando y compilando..."
install_e2e
(cd "$SERVER_DIR" && sh ./mvnw -B -q package -DskipTests) >"$LOGS/e2e-server-build.log" 2>&1 || fail "back" e2e-server-build.log
VITE_API_URL="$API" VITE_DEMO_ACCOUNTS=true build_client build -- --outDir "$E2E_DIR/.app" --emptyOutDir

echo "e2e: levantando base, back y front..."
compose down -v >/dev/null 2>&1
compose up -d --wait db >"$LOGS/e2e-db.log" 2>&1 || fail "base" e2e-db.log
# Los mismos valores locales del .example, sin leer los reales
(cd "$SERVER_DIR" && set -a && . src/main/resources/env.properties.example \
  && DB_URL="localhost:$DB_PORT" CORS_ALLOWED_ORIGINS="http://localhost:$CLIENT_PORT" SPRING_PROFILES_ACTIVE=demo \
  && exec java -jar target/coworkProject-0.0.1-SNAPSHOT.jar --server.port=$SERVER_PORT) >"$LOGS/e2e-server.log" 2>&1 &
PIDS+=("$!")
wait_for "$API/render/health" e2e-server.log
(cd "$ROOT/frontend" && exec npx vite preview --outDir "$E2E_DIR/.app" --port $CLIENT_PORT --strictPort) >"$LOGS/e2e-client.log" 2>&1 &
PIDS+=("$!")
wait_for "http://localhost:$CLIENT_PORT" e2e-client.log

cd "$E2E_DIR" && npx playwright test "$@"
rc=$?
if [ $KEEP -eq 1 ]; then
  echo "e2e: la app sigue en http://localhost:$CLIENT_PORT. Ctrl+C para cortar."
  wait
fi
exit $rc
