---
name: release-test
description: Full release test of OpenCloud in one run: charters from the changelog, upgrade test from the previous release, exploratory test on the upgraded stack, then one short report and one branch. Use for /release-test <version>, "release test 9.3.0" or "test the release X".
---

# Release test (charters → upgrade → exploratory → one report)

Arguments: `<version>` (e.g. `9.3.0`), the OpenCloud version under test.

A release is tested on an upgraded instance, the way admins get it: old data, old configuration, migrations. This
skill runs the three other skills one after another in this session, on one stack, and writes **one** report:

| Step | Skill | Sections | Instead of its last step |
|---|---|---|---|
| 1 Charters | `create-charters` | 1, 2, 4 (3 only if `<version>` already runs) | don't stop after 5, go on |
| 2 Upgrade | `upgrade-test` | Shell rules, 2–6, Safety | no step 7 (report, commit) |
| 3 Exploratory | `release-exploratory-test` | all up to 4, with the pause after P1 | no step 5 (report, commit) |
| 4 Report | this skill | below | |

Read each skill when you get to it and follow it, except for what this table replaces.
Shell rules of the three skills apply throughout.

## 0. Ask — one question at a time; after step 1 only the stack and the migration check
1. The web and reva versions of `<version>` (as in `create-charters` step 1).
2. Upgrade from: the previous release, e.g. `opencloudeu/opencloud-rolling 9.2.0`.
3. Upgrade to: usually `opencloudeu/opencloud dev`, which the user builds from `main` after the web and reva bumps
   and the version bump of opencloud, and tells you when it's ready; after a release also the published image, e.g.
   `opencloudeu/opencloud-rolling 9.3.0`.
4. Stack: asked after the charters (step 1), as in `upgrade-test` step 1, so that the proposal follows them.

After question 3, check both images as in `upgrade-test` step 1 (`image-versions.mjs`): to must contain `<version>` (`+dev` for
`dev`) and the web and reva versions of question 1. Don't go on with a mismatch.

Then `git switch -c release-testing/<version>` from the current HEAD (normally `main`, see "Before Each Run" in
`release-testing/README.md`; if the branch exists: `git switch release-testing/<version>`).
Everything of this run is committed there, in step 4.

## 1. Charters
Write `charters.md` (`create-charters`). Then tell the user, in one line, that it is ready for review and that they can
edit it while the upgrade test runs, and ask question 4 (the stack, with your proposal). Then go on with step 2.

## 2. Upgrade
`upgrade-test` from step 2 on, with the answers of step 0. The migration check of its step 2 is the only question.
A `dev` image reports e.g. `9.3.0+dev` in `status.php`: that counts as `<version>`.

## 3. Exploratory
Before round 1, ask once: "Charters reviewed?" — then `release-exploratory-test <version>` on the upgraded stack,
with the pause after P1 (its step 3a). The upgrade data (`qa-up-*`) is used read-only, as its step 2 says.

## 4. Report and commit
Folder `release-testing/reports/<version>/` (= OUT): `report.md` from `report-template.md` (this folder), `screens/`
with the screenshots used as evidence (copied from both runs' `screens-raw/`), `issues/<ID>.md` with one bug draft
per finding (title line + body for `gh issue create --body-file`).

Keep it short: tables and one line per item, no introductions, no repeating what a table says. Only findings the
explorers or the verify agents confirmed (reproduced twice); details stay local in the run folders (`results/`,
`log.md`, git-ignored): the report says what a reader needs, without linking them. Only the report, the bug drafts,
their screenshots, `charters.md` and `migrations.md` are committed. No credentials, no security findings (those go to the git-ignored `security/` folders and
are told in chat only) — the repository is public.

Commit on `release-testing/<version>`, one `git add` per path:
`release-testing/reports/<version>`, `release-testing/exploratory/releases/<version>`,
`release-testing/upgrade/runs/<from>-to-<to>`, message `release test <version>`. Don't push, no issues, no comments.

Chat: verdict, findings by severity, the path of `report.md`, items for a human decision. Leave the stack running
(clean up: `docker compose -p qa-upgrade down -v`, the user's command).
