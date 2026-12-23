# Preview review layer

Lets reviewers open a pull request's Vercel preview, see what the pull request changed, select text, and leave comments or suggested edits. **Finish review** posts them to the pull request as one GitHub review, signed by the reviewer.

It only exists on Vercel preview builds. Production builds contain none of it.

## What's where

| Path | What it does |
|------|--------------|
| `plugins/reviewLayer/setup.js` | Decides whether the layer is on and loads the change data |
| `plugins/reviewLayer/computeChanges.js` | Works out what the pull request changed (GitHub API first, then git) |
| `plugins/reviewLayer/remarkSourceLines.js` | Stamps each rendered block with its source file and lines |
| `plugins/reviewLayer/index.js` | Loads the overlay, lists changed pages, covers `snippets/` |
| `src/reviewLayer/` | The overlay reviewers see |
| `api/review/[action].js`, `api/_reviewLayer/` | Sign-in and the submit endpoint |
| `src/__tests__/reviewLayer.test.js` | Tests for sign-in and submit |

## Try it locally

No GitHub registration needed. The local sign-in is fake and can only produce a test run that shows the request instead of sending it.

```shell
cd website
export REVIEW_LAYER_LOCAL=1 REVIEW_LAYER_LOCAL_PR=1234
export REVIEW_LAYER_BASE_REF=origin/current   # what to diff against
node scripts/review-layer-local-api.js &      # stands in for Vercel functions
npx docusaurus start
```

Open any changed page, select **Review**, then use the local test sign-in as a member or a non-member.

## Settings

Set these in the Vercel project, for the Preview environment.

| Variable | Needed | What it does |
|----------|--------|--------------|
| `REVIEW_GITHUB_CLIENT_ID` | For sign-in | Client ID of the GitHub App |
| `REVIEW_GITHUB_CLIENT_SECRET` | For sign-in | Client secret of the GitHub App |
| `REVIEW_SESSION_SECRET` | For sign-in | Long random string that seals sessions. Must be the same on every deployment |
| `REVIEW_AUTH_HOST` | For sign-in | The one fixed host GitHub sends reviewers back to, for example `docs-review-auth.example.com` |
| `REVIEW_ALLOWED_ORGS` | No | Comma-separated GitHub orgs whose members can comment. Default `dbt-labs` |
| `REVIEW_ALLOW_ANY_GITHUB_USER` | No | `true` lets any signed-in GitHub account comment. Default off |
| `REVIEW_DRY_RUN` | No | `1` shows the request instead of sending it, even for real sign-ins |
| `REVIEW_PREVIEW_HOST_SUFFIXES` | No | Preview hosts that sign-in may return to. Default `.vercel.app` |
| `REVIEW_MAX_COMMENTS`, `REVIEW_MAX_BODY_LENGTH` | No | Caps per review. Defaults 30 and 4000 |
| `REVIEW_RATE_LIMIT`, `REVIEW_RATE_WINDOW_MINUTES` | No | Reviews per reviewer per window. Defaults 5 and 10 |
| `REVIEW_AUTH_CALLBACK_ON_PRODUCTION` | No | `1` lets a production domain serve only the sign-in callback |
| `GITHUB_TOKEN` | No | Already used by `inject-last-updated.js`. Raises the rate limit for change detection at build time. Never used to post |

Without the four sign-in variables, previews still show change highlights and the changed-pages list. Comments stay off.

Local-only flags: `REVIEW_LAYER_LOCAL`, `REVIEW_LAYER_LOCAL_PR`, `REVIEW_LAYER_LOCAL_PR_FORK`, `REVIEW_LAYER_BASE_REF`, `REVIEW_LAYER_CHANGES`, `REVIEW_LAYER_API_PORT`. They do nothing on Vercel.

## GitHub registration

Register a **GitHub App** (not an OAuth app):

- **Callback URL:** `https://<REVIEW_AUTH_HOST>/api/review/callback`
- **Repository permissions:** Pull requests, read and write. Nothing else
- **Organization permissions:** Members, read-only
- **Expire user authorization tokens:** on
- **Webhook:** off
- **Request user authorization (OAuth) during installation:** off

An org owner installs it on the org with **Only select repositories**, choosing this repo.

The app has no Contents permission, so no token it issues can commit, push, or merge.
