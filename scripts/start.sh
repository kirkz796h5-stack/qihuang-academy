#!/bin/bash
set -e

# Ensure data directory exists (for volume mounts)
DATA_DIR="${SQLITE_PATH:-/data}"
DATA_DIR=$(dirname "$DATA_DIR")
mkdir -p "$DATA_DIR" 2>/dev/null || true

# Initialize database (creates tables + seeds if empty)
node scripts/init-db.mjs

# Start the Next.js production server
exec npm run start
