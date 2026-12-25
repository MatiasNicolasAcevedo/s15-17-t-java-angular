#!/usr/bin/env bash
# Crea la cuenta ADMIN de prueba. La API no permite registrar administradores: se registra una
# cuenta común y se cambia su rol en la base de docker compose. Se puede repetir.
# Uso: ./scripts/create-admin.sh     (con la base de compose y el back en http://localhost:8080)
# SOLO para local: habla con localhost y con el contenedor de la base de este repo.
set -uo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
API="http://localhost:8080/v1/api"
EMAIL="admin@woodwork.local"
PASSWORD="Demo1234!"

fail() { echo "❌ $1"; exit 1; }
post() { curl -s -w '\n%{http_code}' -X POST "$API/auth/$1" -H 'Content-Type: application/json' -d "$2"; }

code=$(post register "{\"email\":\"$EMAIL\",\"password\":\"$PASSWORD\",\"fullName\":\"Admin Demo\"}" | tail -1)
case "$code" in
  201 | 409) ;; # creada, o ya existía
  000) fail "el back no responde en http://localhost:8080: levantalo antes (./scripts/dev.sh)" ;;
  *) fail "el registro falló (HTTP $code)" ;;
esac

# Antes de darle permisos, comprueba que la cuenta sea la de este script
login=$(post login "{\"email\":\"$EMAIL\",\"password\":\"$PASSWORD\"}")
[ "$(tail -1 <<<"$login")" = 200 ] || fail "$EMAIL existe con otra contraseña: no se le da el rol ADMIN"
token=$(sed -n 's/.*"token":"\([^"]*\)".*/\1/p' <<<"$login")

# Usuario y base son los que ya tiene el contenedor
docker compose -f "$ROOT/docker-compose.yml" exec -T db \
  sh -c 'psql -q -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB"' \
  <<<"UPDATE user_entity SET role = 'ADMIN' WHERE email = '$EMAIL';" \
  || fail "no se pudo cambiar el rol: ¿está levantada la base? (docker compose up -d --wait db)"

code=$(curl -s -o /dev/null -w '%{http_code}' "$API/user/listOfUsers" -H "Authorization: Bearer $token")
[ "$code" = 200 ] || fail "la cuenta no quedó como ADMIN: ¿el back usa otra base que la de docker compose?"
echo "✅ ADMIN listo · $EMAIL / $PASSWORD"
