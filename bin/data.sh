#!/usr/bin/env bash
set -euo pipefail

if [ $# -lt 1 ]; then
  echo "Usage: ./bin/data.sh <scratch-org-alias>"
  exit 1
fi

ORG_ALIAS=$1
PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PLAN_FILE="${PROJECT_ROOT}/data/import-plan.json"

if [ ! -f "${PLAN_FILE}" ]; then
  echo "Could not find data import plan at ${PLAN_FILE}"
  exit 1
fi

echo "Importing influencer campaign dataset into org '${ORG_ALIAS}'..."
sf data import tree --plan "${PLAN_FILE}" --target-org "${ORG_ALIAS}"
echo "Data import complete."


