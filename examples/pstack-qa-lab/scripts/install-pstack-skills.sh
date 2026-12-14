#!/usr/bin/env bash
set -euo pipefail

REPO_URL="${PSTACK_REPO_URL:-https://github.com/cursor/plugins.git}"
LOCAL_SOURCE=""

while [[ $# -gt 0 ]]; do
  case "$1" in
    --local-source)
      LOCAL_SOURCE="${2:-}"
      if [[ -z "$LOCAL_SOURCE" ]]; then
        echo "Error: --local-source requires a directory path" >&2
        exit 1
      fi
      shift 2
      ;;
    *)
      echo "Unknown option: $1" >&2
      echo "Usage: $0 [--local-source <path-to-pstack-dir>]" >&2
      exit 1
      ;;
  esac
done

PROJECT_ROOT="$(pwd)"
TARGET_SKILLS_DIR="${PROJECT_ROOT}/.agents/skills"
TMP_CLONE=""

cleanup() {
  if [[ -n "$TMP_CLONE" && -d "$TMP_CLONE" ]]; then
    rm -rf "$TMP_CLONE"
  fi
}
trap cleanup EXIT

if [[ -n "$LOCAL_SOURCE" ]]; then
  PSTACK_DIR="$LOCAL_SOURCE"
else
  TMP_CLONE="$(mktemp -d)"
  git clone --depth 1 --filter=blob:none --sparse "$REPO_URL" "$TMP_CLONE/plugins" >/dev/null
  git -C "$TMP_CLONE/plugins" sparse-checkout set \
    pstack/skills/poteto-mode \
    pstack/skills/tdd \
    pstack/skills/principle-prove-it-works >/dev/null
  PSTACK_DIR="$TMP_CLONE/plugins/pstack"
fi

for required in \
  "$PSTACK_DIR/skills/poteto-mode/SKILL.md" \
  "$PSTACK_DIR/skills/poteto-mode/worker.md" \
  "$PSTACK_DIR/skills/poteto-mode/playbooks/bug-fix.md" \
  "$PSTACK_DIR/skills/tdd/SKILL.md" \
  "$PSTACK_DIR/skills/principle-prove-it-works/SKILL.md"; do
  if [[ ! -f "$required" ]]; then
    echo "Error: missing expected pstack file: $required" >&2
    exit 1
  fi
done

mkdir -p "$TARGET_SKILLS_DIR/poteto-mode/playbooks" \
         "$TARGET_SKILLS_DIR/tdd" \
         "$TARGET_SKILLS_DIR/principle-prove-it-works"

cp "$PSTACK_DIR/skills/poteto-mode/SKILL.md" "$TARGET_SKILLS_DIR/poteto-mode/SKILL.md"
cp "$PSTACK_DIR/skills/poteto-mode/worker.md" "$TARGET_SKILLS_DIR/poteto-mode/worker.md"
cp "$PSTACK_DIR/skills/poteto-mode/playbooks/bug-fix.md" "$TARGET_SKILLS_DIR/poteto-mode/playbooks/bug-fix.md"
cp "$PSTACK_DIR/skills/tdd/SKILL.md" "$TARGET_SKILLS_DIR/tdd/SKILL.md"
cp "$PSTACK_DIR/skills/principle-prove-it-works/SKILL.md" "$TARGET_SKILLS_DIR/principle-prove-it-works/SKILL.md"

echo "Installed 3 official pstack skills into ${TARGET_SKILLS_DIR}:"
echo "  - poteto-mode/SKILL.md (+ worker.md, playbooks/bug-fix.md)"
echo "  - tdd/SKILL.md"
echo "  - principle-prove-it-works/SKILL.md"
