# Contributing

## Branches

`main` is always releasable. Nothing is committed to it directly; every change goes through a pull request.

| Prefix | Use for |
|---|---|
| `feat/` | new user-facing behaviour (`feat/locative-module`) |
| `fix/` | bug fixes (`fix/last-heart-blank-screen`) |
| `content/` | words, lessons, dialogues, stories |
| `design/` | visual changes with no new behaviour |
| `refactor/` | code changes that keep behaviour the same |
| `chore/` | tooling, dependencies, CI, repo settings |
| `docs/` | documentation only |

Keep a branch to one topic. If a second topic shows up, open a second branch.

## Commits

[Conventional Commits](https://www.conventionalcommits.org/), in English:

```
<type>(<scope>): <imperative summary, max ~72 chars>

Why the change was needed and what was decided. Wrap at ~72 columns.
Mention what was verified (tests, tsc, device) and what was not.
```

- Types: `feat`, `fix`, `content`, `design`, `refactor`, `test`, `chore`, `docs`, `perf`.
- Scopes are optional and loose: `quiz`, `lessons`, `dictionary`, `grammar`, `design`, `i18n`, `db`, `audio`, `ci`…
- The summary says what changes, in the imperative: "Add locative quiz type", not "Added" or "Adds".
- The body explains *why*. The diff already shows *what*.
- Breaking a saved-data format (SQLite schema, settings keys) needs `BREAKING CHANGE:` in the footer and a migration.

## Pull requests

1. Branch off an up-to-date `main`.
2. Before opening the PR, run locally:
   ```bash
   npm run type-check
   npm test
   npx eslint <changed files>
   ```
3. Open the PR with `gh pr create`. The title follows the commit format above; the template asks for the rest.
4. CI runs type-check, tests and lint. Type-check and tests must pass.
5. Merge with **squash**. The PR title becomes the commit on `main`, and the branch is deleted automatically.

UI changes need before/after screenshots in the PR (light and dark if colours changed).

## Issues and labels

Bugs and feature ideas go into issues using the templates. Labels:

- type: `bug`, `feature`, `content`, `design`, `chore`
- area: `area: grammar`, `area: lessons`, `area: quiz`, `area: ui`
- `blocked`, `good first issue`

Link the PR to its issue with `Closes #12` in the PR body.

## Releases

1. Bump `version` in `package.json` and `app.json`, and `android.versionCode` by 1.
2. Merge that to `main`, then tag: `git tag vX.Y.Z && git push origin vX.Y.Z`.
3. Build the APK/AAB and publish: `gh release create vX.Y.Z <apk> --title vX.Y.Z --notes-file notes.md`.

Semantic versioning: new content or features bump the minor version, fixes bump the patch.
