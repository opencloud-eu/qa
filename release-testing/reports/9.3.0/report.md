# Release test — OpenCloud 9.3.0

| | |
|---|---|
| Upgrade | `opencloudeu/opencloud-rolling:9.2.0` → `opencloudeu/opencloud-rolling:9.3.0` (status.php `9.3.0`, edition rolling), web `9.0.0`, reva `3.1.0` |
| Stack | opencloud-compose `origin/main` (59af952), `docker-compose.yml:yjs/yjs.yml:traefik/opencloud.yml:weboffice/collabora.yml:traefik/collabora.yml:search/tika.yml` |
| Date | 2026-12-09, about 3 h, Claude Code Claude Opus 5.5 (7 seed, 8 verify, 9 explorer agents) |
| Verdict | **go with known issues** — no data loss from the upgrade except unread notifications (U1, known since 8.1.0), all new features work; the new audit log misses failed logins (C3-1). Final decision: test manager. |

## Findings

| ID | Severity | Test | Title | Component | Issue |
|---|---|---|---|---|---|
| U1 | Major | upgrade | Unread notifications lost when the container is recreated (known since 8.1.0, not a regression) | opencloud | [opencloud#4288](https://github.com/opencloud-eu/opencloud/issues/4288) |
| C3-1 | Major | exploratory C3 | Failed login in the login form writes no audit record | opencloud | [opencloud#4291](https://github.com/opencloud-eu/opencloud/issues/4291) |
| C3-2 | Minor | exploratory C3 | Denied upload into a viewer share not audited (denied delete is) | reva / opencloud | [opencloud#4294](https://github.com/opencloud-eu/opencloud/issues/4294) |
| C3-3 | Minor | exploratory C3 | User Light writes a `space.create` denied warning per request | reva | [opencloud#4293](https://github.com/opencloud-eu/opencloud/issues/4293) |
| C14-1 | Minor | exploratory C14 | Untranslated strings scrambled in RTL | web | [draft](issues/C14-1.md) |
| C5-1 | Minor | upgrade + exploratory C5 | Favorites footer "0 files, 0 folders" for favorite spaces | web | [web#4790](https://github.com/opencloud-eu/web/issues/4790) |
| C6-1 | Minor | exploratory C6 | Drag to trash without delete permission: no feedback | web | [draft](issues/C6-1.md) |
| U2 | Minor | upgrade | No sort arrow in the spaces list with the removed stored `members` sort | web | [draft](issues/U2.md) |
| U3 | Minor | upgrade | OCS share API answers 500 while new shares are disabled | opencloud / reva | [draft](issues/U3.md) |
| U4 | Minor | upgrade | Console TypeError `replaceAll` for internal links (also in 9.2.0) | web | [draft](issues/U4.md) |
| U5 | Question | upgrade | `setPassword` accepted on internal links (grants nothing) | opencloud | [draft](issues/U5.md) |

Severity: Blocker (data loss, security, core flow broken) · Major (no workaround) · Minor · Question (intended?).
Known, not filed again: web#4543 (101-character tag disappears with "Failed to edit tags").

## Upgrade

| Migration step | Result |
|---|---|
| 9.3.0 started on the 9.2.0 config before the patch | ✅ starts, no errors besides a transient Collabora discovery 404 |
| `opencloud init --diff` + patch | ✅ "no changes, your config is up to date" — no patch needed |
| Revision cleanup: `--all --strategy "7d, auto, 90d" --dry-run --verbose` | ✅ 729 files in 15 spaces, 0 deleted, 3 disabled spaces skipped, 0 failed |
| Revision cleanup: `STORAGE_USERS_REVISIONS_CLEANUP_STRATEGY` + `STORAGE_USERS_FILEMETADATA_CACHE_STORE=nats-js-kv`, real run `--strategy 2` on one file | ✅ 4 of 6 versions deleted, 2 newest kept, current content and id unchanged, Activities kept |
| Audit log: `OC_AUDIT_ENABLED=true`, `OC_ADD_RUN_SERVICES=audit` | ✅ OTel/OCSF records, no secrets, legacy log off; ❌ C3-1, C3-2, C3-3 |
| `PROXY_TRUSTED_PROXIES` (default) | ✅ `client.address` is the client, not traefik |
| activitylog TTL / version key in stream metadata (oc#4115) | ✅ all activities kept, V1 migration not re-run |
| Personal space permissions (oc#3876) | ✅ changed as intended: Space Admins no longer list or read other users' personal spaces; Admins and project spaces unchanged |
| `OC_DISABLE_NEW_USER_SHARES`, `OC_DISABLE_NEW_PUBLIC_LINKS` on, then off (oc#4032) | ✅ existing shares/links usable, changeable, deletable; new ones refused (36/36); ❌ U3 |
| View options and sorting only in local storage (web#4571, web#4586, web#4621) | ✅ kept except items per page (intended); ❌ U2 |
| Search on the old index via graph (web#4693) | ✅ no re-index needed; video taken date only after `search index --force-rescan` |
| Guest links (`OC_ENABLE_GUEST_LINKS=true`) | ✅ stack starts with it |

| Area | Before | After |
|---|---|---|
| files | 18/18 + 39/39 | 20/20 + 40/40 |
| sharing | 12/12 + 81/81 | 12/12 + 81/81 |
| spaces | 14/14 + 16/16 | 15/15 + 17/17 |
| admin | 10/10 + 14/14 | 10/10 + 15/15 (oc#3876 changes intended) |
| account | 8/8 + 5/5 | 8/8 + 6/7 ❌ U1, U2 |
| search | 7/7 + 38/38 + UI 17/17 | 7/7 + 38/38 + UI 17/17 |
| editors | 25/25 | 24/25 ❌ U1 |

## Exploratory

| Charter | Prio | Result |
|---|---|---|
| R0 Regression smoke | P1 | ✅ |
| C1 PDF viewer | P1 | ✅ text, forms, pages, read-only, damaged/large PDFs |
| C2 Revision cleanup and version age | P1 | ✅ |
| C3 New audit log | P1 | ⚠️ C3-1, C3-2, C3-3 |
| C4 Quick-create buttons | P1 | ✅ |
| C5 Favorites for spaces and shares | P1 | ⚠️ C5-1 |
| C6 Drag to trash | P1 | ⚠️ C6-1 |
| C7 Duplicate | P1 | ✅ |
| C8 Public link details, "Shared via link" | P1 | ✅ |
| C9 Infinite scroll, "All" | P1 | ✅ |
| C10 Sorting and view options in the browser | P1 | ✅ (tiles sort chip shows "A-Z" — not new, since before web 8.3.0) |
| C11 Search | P1 | ✅ |
| C12 Many uploads | P1 | ✅ |
| C13 Editors | P1 | ✅ |
| C14 Right-to-left layout | P1 | ⚠️ C14-1 (Arabic only) |
| C15 Live metadata updates | P2 | ✅ |
| C16 Collabora and external apps | P2 | ✅ happy path |
| C17 Sharing fixes | P2 | ✅ partly |
| C18 Space image and header | P2 | ✅ in the upgrade verify (old and new images, cropper) |
| C19 Tika thumbnails | P2 | ➖ not tested: Tika thumbnails not configured in opencloud-compose |
| C20 Trash and error states | P2 | ✅ partly |
| C21 Web UI polish | P3 | ✅ partly (support card, version check) |
| C22 Small UI fixes | P3 | ✅ 2 of 21 (web#4641, web#4601) |
| C23 Small API fixes | P3 | ➖ not testable on this stack (no postprocessing delay, impersonation off, local proxy) |

## Not tested
- Mail notifications — no mail server on the host.
- C1 signatures (draw/type/upload, SVG refused), highlight, comments, page reorder.
- C14 Persian, Hebrew, Uyghur; share panel, admin settings and editors in RTL.
- C19 Tika thumbnails — needs `OC_TIKA_URL` and `TIKA_PRESETS=thumbnail`.
- C21 critical-update card, Easy/Sign Language links (theme URLs not set), long app versions.
- C23 COPY 425, app token 404, HTTP→HTTPS redirect, guest renewal `pin`.
- OX guest invite (web#4581), federation (OCM), Excalidraw and other web extensions — not in the stack.
- Security fixes and advisories — not tested in the public repository.

## For the test manager
- **Release notes** miss about 30 PRs of the tag, among them oc#4115 (ACTION REQUIRED: activitylog now honours
  `OC_PERSISTENT_STORE_TTL`), oc#3876 (Space Admins no longer see other users' personal spaces) and oc#4032 (switches to
  disable new shares). Also worth one line: videos get their taken date only after a search re-index, and the dry run
  of the revision cleanup doesn't need `nats-js-kv` (the notes put it first).
- **U1** has been found in three upgrade tests; filed now as opencloud#4288.
- **Questions** from the explorers (details in the results): Space Editors get no Share action in project spaces;
  quick-create without extension creates a file no app opens; the Versions panel shows the mtime while the cleanup uses
  the creation time; WebDAV accepts U+202E in names (web rejects it); EXIF time without zone treated as UTC; the upload
  overlay says "uploading" while paused and "1 folder uploaded" after cancel; share update errors still only in the toast details.
- `compose.mjs --env` now accepts values with commas (needed for `OC_ADD_RUN_SERVICES=a,b` and the cleanup strategy).

Details: [charters](../../exploratory/releases/9.3.0/charters.md) ·
[upgrade migrations](../../upgrade/runs/9.2.0-to-9.3.0/migrations.md)
