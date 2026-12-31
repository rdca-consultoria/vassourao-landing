---
name: land-pull-request
description: Use when the user approves merging a pull request or asks to merge, ship or land one, and when cleaning up a worktree, its dev container and its branch.
---

# Land a pull request

Merge only a pull request that the user has approved. If you only have to remove a worktree, go to step 5.

## 1. Before the merge

1. Record the feedback from the user's review, as "Handing off work" says. Do this first, because a new commit restarts the checks.
2. If it is a draft, mark it ready (`gh pr ready <number>`). This starts the Sonar scan.
3. Wait for all checks on the latest commit. A draft, a fork or Dependabot gets no scan.
4. Read what Sonar reports. Both lists are public:
   - `https://sonarcloud.io/api/issues/search?componentKeys=rdca-consultoria_vassourao-landing&resolved=false&pullRequest=<number>`
   - `https://sonarcloud.io/api/hotspots/search?projectKey=rdca-consultoria_vassourao-landing&pullRequest=<number>`
5. If a check fails, or you have to push a fix, tell the user before you merge.

## 2. Merge

Squash merge, and write the message yourself so that it has no co-author trailers:

```sh
gh api -X PUT 'repos/{owner}/{repo}/pulls/<number>/merge' -f merge_method=squash \
  -f sha=<head sha> -f commit_title='<pull request title> (#<number>)' -f commit_message='<summary>'
```

If GitHub or your permissions refuse the merge, ask the user to merge it. Do not use another tool or credential, and do not push to `main`.

## 3. After the merge

1. Check the runs on the merge commit: `gh api 'repos/{owner}/{repo}/actions/runs?head_sha=<merge sha>'`. A deploy runs unless every changed file is in `paths-ignore` in `.github/workflows/deploy.yml`.
2. If it deployed, test the live site from your worktree:

   ```sh
   git fetch origin && git switch --detach origin/main
   devcontainer up --workspace-folder .
   devcontainer exec --workspace-folder . env BASE_URL=https://vassourao.cc pnpm test:e2e
   ```

3. If there is a Linear issue, update it as the "Linear issues" instructions say.
4. Update the main checkout (the first entry of `git worktree list`), only if it is on `main` with no uncommitted changes: `git -C <path> pull --ff-only`, then `apm install` in it. New sessions load their rules and skills from there. If you skip this, say why.

## 4. Report, then ask

Report the merge, the deploy and the live checks. Then ask whether to clean up and archive the session. Approval to merge does not cover either. Do not continue until the user agrees.

## 5. Clean up

1. In the worktree, check that `git status` shows nothing to keep.
2. Check that the branch has nothing that the pull request lacks. `git rev-parse <branch>` must equal `gh api 'repos/{owner}/{repo}/pulls/<number>' --jq .head.sha`. If it differs, or there is no pull request, ask the user before you delete the branch.
3. From the worktree root, remove its dev container and image, if it has them:

   ```sh
   container=$(docker ps -aq --filter "label=devcontainer.local_folder=$PWD")
   if [ -n "$container" ]; then
     image=$(docker inspect --format '{{.Config.Image}}' "$container")
     docker rm -f "$container" && docker rmi "$image"
   fi
   ```

   Keep the `vassourao-landing-pnpm-store` volume.
4. From the main checkout, run `git worktree remove <path>`, then `git branch -D <branch>`. `-d` refuses after a squash merge. GitHub deletes the remote branch on merge.
5. If the user agreed to archive the session, do that as your last action. If you have no tool for it, or it fails, tell the user to archive it.
