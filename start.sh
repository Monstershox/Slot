#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"

echo "========================================"
echo " VenueRent - Kunlik ijara MVP (mockup)"
echo "========================================"

if ! command -v node >/dev/null 2>&1; then
  echo "[ERROR] Node.js topilmadi. https://nodejs.org dan o'rnating (LTS)."
  exit 1
fi

if [ ! -d node_modules ]; then
  echo "[1/2] Paketlarni o'rnatish..."
  npm install
else
  echo "[1/2] Paketlar o'rnatilgan. Tashlab o'tilmoqda."
fi

echo
echo "[2/2] Dev server: http://localhost:8080 (Ctrl+C to'xtatish)"
npm run dev
