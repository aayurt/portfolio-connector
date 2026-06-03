#!/bin/bash
set -e

APP_NAME="admin-connector"
REMOTE_USER="root"
REMOTE_HOST="PersonalVPS"
REMOTE_DIR="/var/www/${APP_NAME}"

echo "🏗️  Building ${APP_NAME}..."
npm run build

echo "📦 Preparing standalone output..."
cp -r public .next/standalone/public 2>/dev/null || true
mkdir -p .next/standalone/.next
cp -r .next/static .next/standalone/.next/static

echo "📤 Transferring to VPS..."
rsync -avz --delete \
  .next/standalone/ \
  "${REMOTE_USER}@${REMOTE_HOST}:${REMOTE_DIR}/"

echo "📦 Copying ecosystem config..."
scp ecosystem.config.cjs "${REMOTE_USER}@${REMOTE_HOST}:${REMOTE_DIR}/"

echo "🔄 Restarting PM2..."
ssh "${REMOTE_USER}@${REMOTE_HOST}" << 'EOF'
  cd /var/www/admin-connector
  npm install sharp --ignore-scripts=false 2>/dev/null || true
  pm2 reload ecosystem.config.cjs --only admin-connector || pm2 start ecosystem.config.cjs --only admin-connector
  pm2 save
EOF

echo "✅ Deploy complete! Running on port 3003"
