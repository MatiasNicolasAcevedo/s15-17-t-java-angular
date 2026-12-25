#!/usr/bin/env bash
# Gate rápido del proyecto: build (con clean) + lint + tests de cada parte.
# Uso: ./scripts/verify.sh [--server] [--client]   (sin opciones: ambas partes)
# Sale con código != 0 si algo falla. Detalle en .verify-logs/ (ignorado por git).
set -uo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SERVER_DIR="$ROOT/backend/coworkProject"
CLIENT_DIR="$ROOT/frontend"
LOGS="$ROOT/.verify-logs"
mkdir -p "$LOGS"

RUN_SERVER=0; RUN_CLIENT=0
for arg in "$@"; do
  case "$arg" in
    --server) RUN_SERVER=1 ;;
    --client) RUN_CLIENT=1 ;;
    -h|--help) sed -n '2,4p' "$0"; exit 0 ;;
    *) echo "Opción desconocida: $arg" >&2; exit 2 ;;
  esac
done
if [ $RUN_SERVER -eq 0 ] && [ $RUN_CLIENT -eq 0 ]; then RUN_SERVER=1; RUN_CLIENT=1; fi

FAILED=0
SUMMARY=()

line_coverage() { # porcentaje de líneas, sumando la tabla de JaCoCo
  awk -F, 'NR > 1 { m += $8; c += $9 } END { if (m + c) printf "%.1f %%", 100 * c / (m + c); else print "?" }' target/site/jacoco/jacoco.csv 2>/dev/null
}

# --- server ---------------------------------------------------------------
verify_server() {
  local log="$LOGS/server.log" status jdk tests
  jdk="$(java -version 2>&1 | grep -m1 -oE 'version "[0-9]+' | grep -oE '[0-9]+$' || echo '?')"
  cd "$SERVER_DIR" || return 1

  # Los tests levantan su propio PostgreSQL con Testcontainers.
  if ! docker info >/dev/null 2>&1; then
    FAILED=1; SUMMARY+=("server: ❌ Docker no responde: los tests del back lo necesitan"); return
  fi

  echo "verify: server → ./mvnw -B clean verify (log: .verify-logs/server.log)"
  if sh ./mvnw -B clean verify >"$log" 2>&1; then
    tests="$(grep -E 'Tests run: [0-9]+' "$log" | tail -1 | awk -F'[:,]' '{ print $2 - $8 }')" # corridos menos salteados
    tests="${tests:-0}"
    if [ "$tests" -eq 0 ]; then
      FAILED=1; status="✅ build ❌ no corrió ningún test [JDK $jdk]"
    else
      status="✅ build ✅ tests ($tests) ✅ cobertura $(line_coverage) [JDK $jdk]"
    fi
  else
    FAILED=1
    if grep -qE 'Tests run:.*(Failures: [1-9]|Errors: [1-9])' "$log"; then
      status="✅ build ❌ tests ($(grep -E 'Tests run:' "$log" | tail -1 | sed 's/^\[[A-Z]*\] //')) [JDK $jdk]"
    elif grep -q 'Coverage checks have not been met' "$log"; then
      status="✅ build ❌ cobertura $(line_coverage), bajo el umbral del pom.xml [JDK $jdk]"
    else
      status="❌ build [JDK $jdk]"
      grep -m3 -E '\[ERROR\]' "$log" | sed 's/^/  /'
      if grep -qiE 'release version|invalid target release|Unsupported class file|lombok' "$log"; then
        echo "  pista: revisá la versión del JDK (el proyecto compila con JDK 21; ver .sdkmanrc)"
      fi
    fi
  fi
  SUMMARY+=("server: $status")
}

# --- client ---------------------------------------------------------------
verify_client() {
  local status="" lint build tests
  cd "$CLIENT_DIR" || return 1
  if [ ! -d node_modules ] || [ package-lock.json -nt node_modules ]; then
    echo "verify: client → npm ci"
    npm ci --no-audit --no-fund >"$LOGS/client-install.log" 2>&1 || { FAILED=1; SUMMARY+=("client: ❌ npm ci (ver .verify-logs/client-install.log)"); return; }
  fi

  echo "verify: client → npm run lint"
  if npm run lint >"$LOGS/client-lint.log" 2>&1; then lint="✅ lint"; else
    FAILED=1; lint="❌ lint ($(grep -oE '[0-9]+ problems? \([0-9]+ errors?, [0-9]+ warnings?\)' "$LOGS/client-lint.log" | tail -1))"
  fi

  echo "verify: client → npm run build"
  if npm run build >"$LOGS/client-build.log" 2>&1; then build="✅ build"; else
    FAILED=1; build="❌ build"; grep -m3 -iE 'error' "$LOGS/client-build.log" | sed 's/^/  /'
  fi

  echo "verify: client → tests con cobertura"
  if npm run test:coverage >"$LOGS/client-test.log" 2>&1; then
    tests="✅ tests ($(sed 's/\x1b\[[0-9;]*m//g' "$LOGS/client-test.log" | grep -oE 'Tests +[0-9]+ passed' | grep -oE '[0-9]+')) ✅ cobertura $(node -p "require('./coverage/coverage-summary.json').total.lines.pct") %"
  else
    FAILED=1; tests="❌ tests o cobertura (ver .verify-logs/client-test.log)"
  fi
  status="$lint $build $tests [Node $(node -v)]"
  SUMMARY+=("client: $status")
}

[ $RUN_SERVER -eq 1 ] && verify_server
[ $RUN_CLIENT -eq 1 ] && verify_client

echo
joined=""; for s in "${SUMMARY[@]}"; do joined="${joined:+$joined · }$s"; done
echo "verify: $joined"
[ $FAILED -eq 0 ] && echo "verify: ✅ OK" || echo "verify: ❌ FALLA (detalle en .verify-logs/)"
exit $FAILED
