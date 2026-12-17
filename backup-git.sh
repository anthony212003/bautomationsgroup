#!/usr/bin/env bash
set -e

cd /root/b-automations-web
git add .

if ! git diff --cached --quiet; then
  git commit -m "backup: automated nightly snapshot ($(date '+%Y-%m-%d %H:%M %Z'))"
  git push origin main
fi
