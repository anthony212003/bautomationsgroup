#!/usr/bin/env bash
set -e

APP_DIR="/root/b-automations-web"
MSG="${1:-"chore: manual deployment update ($(date '+%Y-%m-%d %H:%M %Z'))"}"

cd "$APP_DIR"

echo "1/4 Building Next.js production bundle..."
npm run build

echo "2/4 Setting webadmin permissions and restarting PM2..."
chown -R webadmin:webadmin "$APP_DIR"
su - webadmin -c "pm2 restart b-automations-web"

echo "3/4 Logging version to Git..."
git add .
if ! git diff --cached --quiet; then
  git commit -m "$MSG"
  echo "4/4 Pushing offsite to GitHub..."
  git push origin main
  echo "Done! Deployed and pushed: $MSG"
else
  echo "4/4 No code changes detected to commit."
fi
