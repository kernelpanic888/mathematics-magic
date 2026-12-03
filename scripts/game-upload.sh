#!/bin/bash
# macOS / Bash 3.2+: batch upload of game images.
# Bash 3.2 treats empty arrays as unset under nounset.
# Keep errexit and pipefail; empty inboxes are normal.
set -eo pipefail
shopt -s nullglob nocaseglob
INBOX="$HOME/Pictures/mathematics-magic"
REPO="$HOME/.math-game-uploader"
REMOTE="https://github.com/kernelpanic888/mathematics-magic.git"
BRANCH=main
MODE="${1:---watch}"
case "$MODE" in
  --watch|--once) ;;
  *) echo "Usage: $0 [--watch|--once]" >&2; exit 2 ;;
esac
mkdir -p "$INBOX/uploaded"
LOCK="$INBOX/.upload.lock"
if ! mkdir "$LOCK" 2>/dev/null; then
  echo "Uploader already running (or stale lock: $LOCK)." >&2
  exit 1
fi
BATCH=""
cleanup() {
  if [ -n "$BATCH" ]; then rm -rf -- "$BATCH"; fi
  rmdir "$LOCK" 2>/dev/null || true
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM
if [ ! -d "$REPO/.git" ]; then
  git clone --branch "$BRANCH" "$REMOTE" "$REPO"
fi
cd "$REPO"
if [ "$(git remote get-url origin)" != "$REMOTE" ] || [ "$(git symbolic-ref --short HEAD)" != "$BRANCH" ]; then
  echo "Unexpected repository or branch: $REPO" >&2
  exit 1
fi
if [ -n "$(git status --porcelain)" ]; then
  echo "Uploader clone is dirty; inspect $REPO before proceeding." >&2
  exit 1
fi
echo "Watching $INBOX -> game/ on GitHub ($MODE)"
while true; do
  files=("$INBOX"/*.webp "$INBOX"/*.png "$INBOX"/*.jpg "$INBOX"/*.jpeg)
  BATCH=$(mktemp -d "${TMPDIR:-/tmp}/math-game.XXXXXXXX")
  for file in "${files[@]}"; do
    [ -f "$file" ] && [ ! -L "$file" ] && [ -s "$file" ] || continue
    name=${file##*/}
    before=$(stat -f '%z:%m' "$file") || continue
    sleep 1
    after=$(stat -f '%z:%m' "$file") || continue
    [ "$before" = "$after" ] || continue
    if ! cp -- "$file" "$BATCH/$name" || ! cmp -s -- "$file" "$BATCH/$name"; then
      rm -f -- "$BATCH/$name"
    fi
  done
  ready=("$BATCH"/*)
  if [ ${#ready[@]} -gt 0 ]; then
    # Never rebase over uncommitted changes or force-push.
    if ! git pull --rebase origin "$BRANCH"; then
      echo "Pull failed. Images remain in the inbox; inspect $REPO." >&2
      exit 1
    fi
    mkdir -p game
    for snapshot in "${ready[@]}"; do
      name=${snapshot##*/}
      cp -- "$snapshot" "game/$name"
      git add -- "game/$name"
    done
    if ! git diff --cached --quiet; then
      git commit -m "Update game assets (${#ready[@]} images)"
    fi
    if git push origin "$BRANCH"; then
      archive=$(mktemp -d "$INBOX/uploaded/$(date +%Y%m%d-%H%M%S).XXXXXXXX")
      for snapshot in "${ready[@]}"; do
        name=${snapshot##*/}
        # Do not archive a newer file that arrived during the push.
        if cmp -s -- "$INBOX/$name" "$snapshot"; then
          mv -- "$INBOX/$name" "$archive/$name"
          printf '[OK] %s -> game/%s\n' "$name" "$name"
        else
          printf '[CHANGED] %s retained for next batch\n' "$name"
        fi
      done
    else
      echo "Push failed. Files retained; retry on next run." >&2
      if [ "$MODE" = --once ]; then exit 1; fi
    fi
  fi
  rm -rf -- "$BATCH"
  BATCH=""
  [ "$MODE" = --once ] && break
  sleep 3
done
