# Migrations 9.2.0 → 9.3.0 (confirmed by the test manager)

From `opencloudeu/opencloud-rolling:9.2.0` (web 8.3.0, reva 3.0.1) to `opencloudeu/opencloud-rolling:9.3.0`
(web 9.0.0, reva 3.1.0). Compose ref `origin/main` for both phases,
`COMPOSE_FILE=docker-compose.yml:yjs/yjs.yml:traefik/opencloud.yml:weboffice/collabora.yml:traefik/collabora.yml:search/tika.yml`.

| # | Change | PR | What an existing install must do | How the test checks it |
|---|---|---|---|---|
| 1 | Config migration | standard | `opencloud init --diff` + patch | start 9.3.0 before and after the patch; keys only in the report |
| 2 | Revision cleanup | reva#895 reva#1042 oc#3778 oc#4111 oc#4246 | nothing (default `disabled`); optional strategy; a real run of the command needs `STORAGE_USERS_FILEMETADATA_CACHE_STORE=nats-js-kv`, a dry run doesn't (README; the release notes put it before the dry run) | `--dry-run --verbose` on all data; strategy `7d, auto, 90d`; real run `--strategy 2` only on a dedicated `qa-up-revisions` file |
| 3 | New audit log | oc#3864 reva#956 | nothing (legacy audit log keeps running without `OC_AUDIT_ENABLED`) | `OC_AUDIT_ENABLED=true`, `audit` in `OC_ADD_RUN_SERVICES`; records for login, failed login, upload, share, link |
| 4 | `PROXY_TRUSTED_PROXIES` | oc#3864 | nothing for compose (traefik in a private network) | `client.address` in audit records is the client, not traefik |
| 5 | activitylog store TTL — ACTION REQUIRED in the PR, missing in the release notes | oc#4115 | only if `OC_PERSISTENT_STORE_TTL` is set (not in compose) | activities from before the upgrade still listed; V1 migration not re-run (log) |
| 6 | Personal space permissions — missing in the release notes | oc#3876 | `Drives.List` / `Drives.ReadWrite` now project-space scoped; `Drives.ListPersonal` only for Admin | Space Admin (margaret), Admin (dennis, admin): admin settings → Spaces before/after |
| 7 | Disable new shares — missing in the release notes | oc#4032 | nothing (off by default) | switch on `OC_DISABLE_NEW_USER_SHARES`, `OC_DISABLE_NEW_PUBLIC_LINKS` briefly: old shares/links work, new ones refused; switch off before the exploratory test |
| 8 | Audio/GeoGebra previews only via Tika | oc#4199, reverted by oc#4254 | nothing (reverted in the same release) | mp3 with cover art preview before/after |
| 9 | View options and sorting only in local storage | web#4571 web#4586 | nothing; items per page must be picked again (PR) | account agent keeps a storageState with view mode, tile size, items per page, sorting; compare after |
| 10 | web-client webdav search removed | web#4693 | nothing (extensions only) | UI search on the index from before the upgrade (search verify) |
| 11 | Sort fields per list, no "Most members" in the spaces overview | web#4621 | nothing | a stored members sort opens without errors |
| 12 | `SpaceImageModal` → `ImageCropperModal`, OX guests | web#4622 web#4581 | nothing (extension API; OX not in the stack) | space image before/after (spaces); OX → Not tested |

After the upgrade also, as in the skill: notifications + mail to the host inbucket, guest links.

Release notes gaps: about 30 PRs of the tag are not in the release notes, among them oc#4115 (ACTION REQUIRED),
oc#3876 and oc#4032 (list: `gh release view v9.3.0` vs. `compare/v9.2.0...v9.3.0`).
