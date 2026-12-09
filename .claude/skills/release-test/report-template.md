# Release test — OpenCloud <version>

| | |
|---|---|
| Upgrade | `<from image:tag>` → `<to image:tag>` (status.php `<productversion>`), web `<version>`, reva `<version>` |
| Stack | opencloud-compose `<ref>`, `<COMPOSE_FILE>` |
| Date | <date>, <minutes> min, Claude Code <model> |
| Verdict | **go / go with known issues / no-go** — <one sentence>. Final decision: test manager. |

## Findings

| ID | Severity | Test | Title | Component | Issue |
|---|---|---|---|---|---|
| U1 | Major | upgrade | … | reva | [draft](issues/U1.md) |
| C3-1 | Minor | exploratory C3 | … | web | [draft](issues/C3-1.md) |

Severity: Blocker (data loss, security, core flow broken) · Major (no workaround) · Minor · Question (intended?).

## Upgrade

| Migration step | Result |
|---|---|
| `opencloud init --diff` + patch (keys added: …) | ✅ |
| … | ✅ / ❌ U1 |

| Area | Before | After |
|---|---|---|
| files | 24/24 | 24/24 |
| sharing · spaces · admin · account · search · editors | … | … |

## Exploratory

| Charter | Prio | Result |
|---|---|---|
| R0 Regression smoke | P1 | ✅ |
| C1 … | P1 | ⚠️ C1-1 |
| C7 … | P3 | ➖ not tested: <reason> |

## Not tested
- <item> — <reason>

Details: [charters](../../exploratory/releases/<version>/charters.md) ·
[exploratory results](../../exploratory/releases/<version>/results/) ·
[upgrade results](../../upgrade/runs/<from>-to-<to>/results/)
