---
name: push
description: Use when the user writes "push" or asks to push, commit, or publish their current work. Runs the standard delivery workflow: review all working-tree changes via git status/diff, create a new feature/fix branch with an appropriate name, commit all changes to it, and publish the branch as a remote tracking branch on origin. Front-loaded trigger: "push".
---

# Git Push Workflow

When the user writes "push" (or asks to commit and publish their work), execute
exactly these four steps in order. Do not skip or reorder them.

## Step 1 — Review all changes (Github check status)

Inspect the working tree before touching git history.

- Run `git status` to see modified and untracked files.
- Run `git branch --show-current` and `git log --oneline -5` to learn the
  current branch, its base, and the repo's commit-message style.
- Run `git diff` on tracked changes and read every new/untracked file so you
  actually know what you are committing.
- Check for anything that must NOT be committed: secrets, API keys, tokens,
  local `.env` values, build artifacts. `.env` is typically gitignored — if a
  secret shows up in the diff, do NOT stage it and tell the user.
- Report a short summary of what you found (files touched, what changed, any
  concerns) before proceeding.

## Step 2 — Make a new branch with an appropriate name

- Create a branch from the current branch with `git switch -c <name>`.
- Name it after the work being delivered. Match the repo's existing convention
  (this repo uses prefixes like `feature/...` and `fix/...`). For example:
  `feature/readme-redesign`, `fix/login-error`, `feature/maps-page`.
- Use kebab-case and keep it concise but descriptive of the change.

## Step 3 — Commit all changes to the new branch

- Stage the reviewed files explicitly with `git add <paths>` — only the
  intended files, never secrets or stray artifacts.
- Confirm with `git status --short` that the staged set matches what you
  reviewed in Step 1.
- Commit with a clear message that follows the repo's style. Use a subject line
  prefixed with the conventional type (`feat:`, `fix:`, `chore:`, etc.) and add
  a short body summarizing the main points when there is more than one change.
- Verify with `git log --oneline -3` that the commit landed on the new branch.

## Step 4 — Publish the branch (make it a remote branch, not just local)

- Push the new branch to origin and set upstream tracking:
  `git push -u origin <branch>`.
- Confirm the push succeeded and note the GitHub pull-request URL GitHub prints
  (e.g. `https://github.com/<owner>/<repo>/pull/new/<branch>`).

## Rules

- Only commit when the user asked (they did — they wrote "push").
- Never commit secrets or API keys. Flag them and ask before staging.
- Do not amend, force-push, or rewrite history unless explicitly asked.
- Leave the user on the new branch when done.
- Final message: a terse summary of the four steps (branch name, commit hash,
  PR URL) — no long narration.
