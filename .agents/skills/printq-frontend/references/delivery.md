# Feature order and Git checkpoint

Check `README.md`, `backend/config/urls.py`, and the app URLconf to confirm the live contract. The original `PROJECT.md` is historical context and can be read via `git log --all -- PROJECT.md`. Use cash at pickup for the current release.

| Sequence | Django app | Frontend slice |
|---|---|---|
| 1 | `accounts` | Sign-in, session, logout, role guards, then registration and email verification |
| 2 | `orders` | Student list, upload, quote, new/edit/delete, private PDF download, estimated ready time |
| 3 | `handouts` | Search, upload, choose for an order, eligible deletion |
| 4 | `shop` | Queue, batches, status controls, prices |
| 5 | `notifications` | Unread bell, polling, mark read |
| 6 | `shop` | Seven-day stats, then cross-application verification |

When the user requests the guarded sync before a commit, check the branch and worktree, preserve HEAD on a backup branch, stash tracked and untracked changes, fetch origin, and compare HEAD to `origin/main`. Verify the recovery refs and obtain action-time confirmation before a hard reset. Restore the stash without dropping it, resolve conflicts, re-audit and review staged and unstaged diffs, then make the requested commit. Drop the exact stash only after verifying the commit. Preserve local-only commits on the backup branch and confirm which to reapply if necessary.
