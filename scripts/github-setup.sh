#!/usr/bin/env bash
# One-time GitHub setup of a repository made from this template (docs/new-project.md).
# Requires: gh CLI authenticated with admin rights on the repo.
# Usage: scripts/github-setup.sh <owner>/<repo>
set -euo pipefail

REPO="${1:?usage: $0 <owner>/<repo>}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"

echo "→ Default branch: develop, merge methods, auto-delete head branches"
gh api -X PATCH "repos/$REPO" \
  -f default_branch=develop \
  -F allow_squash_merge=true \
  -F allow_merge_commit=true \
  -F allow_rebase_merge=false \
  -F delete_branch_on_merge=true \
  -f squash_merge_commit_title=PR_TITLE \
  -f squash_merge_commit_message=PR_BODY >/dev/null

echo "→ Labels"
node -e '
const labels = require(process.argv[1]);
for (const l of labels) console.log([l.name, l.color, l.description].join("\t"));
' "$ROOT/.github/labels.json" | while IFS=$'\t' read -r name color desc; do
  gh label create "$name" --repo "$REPO" --color "$color" --description "$desc" --force >/dev/null
  echo "   $name"
done

echo "→ Milestones"
for title in "v0.1.0" "v1.0.0 — Launch" "v2.0.0 — Server"; do
  if gh api "repos/$REPO/milestones?state=all&per_page=100" --jq '.[].title' | grep -Fxq "$title"; then
    echo "   $title (exists)"
  else
    gh api -X POST "repos/$REPO/milestones" -f title="$title" >/dev/null
    echo "   $title"
  fi
done

echo "→ Branch protection on main and develop"
# Solo-friendly: PR required, 0 approvals (self-review checklist), checks must pass,
# branch up to date, no force-push, no deletion. Linear history NOT required (release back-merges).
for branch in main develop; do
  gh api -X PUT "repos/$REPO/branches/$branch/protection" --input - >/dev/null <<JSON
{
  "required_status_checks": { "strict": true, "contexts": ["ci"] },
  "enforce_admins": true,
  "required_pull_request_reviews": { "required_approving_review_count": 0, "dismiss_stale_reviews": true },
  "restrictions": null,
  "required_linear_history": false,
  "allow_force_pushes": false,
  "allow_deletions": false,
  "required_conversation_resolution": true
}
JSON
  echo "   $branch"
done

echo "Done."
