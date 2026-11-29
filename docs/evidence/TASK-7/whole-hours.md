# Evidence — TASK-7 whole-hour estimates

- Revision: `b4aeb986d89e7ee063a4df238fa91832081e1441` (`git rev-parse HEAD` → `b4aeb98` "Cover AC2 with route tests, require Agent involvement in the PR template", the last non-evidence commit of the PR)
- Ran: 2026-11-29, 14:10 (UTC+2), Windows 11 Pro (10.0.26300), Node v25.2.1
- Who ran it: @JKord (local run via Claude Code)

## `npm test`

```text
> ws1-homework-starter@0.1.0 test
> vitest run


 RUN  v5.1.0 C:/Users/y.kordiuk/Projects/test/2026-spd-ws1-homework-starter

(node:77404) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use `node --trace-warnings ...` to show where the warning was created)
(node:107404) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use `node --trace-warnings ...` to show where the warning was created)
warning: in the working copy of 'db/migrations/001_a.sql', LF will be replaced by CRLF the next time Git touches it

 Test Files  3 passed (3)
      Tests  23 passed (23)
   Start at  14:10:03
   Duration  1.77s (tests 97%, import 2%, transform 1%, worker 1%)
```

Exit code: 0

## `npm test` without LLM proxy variables

`env -u ANTHROPIC_BASE_URL -u ANTHROPIC_AUTH_TOKEN -u LITELLM_PROXY_URL npm test` (Git Bash):

```text
 Test Files  3 passed (3)
      Tests  23 passed (23)
   Start at  14:10:12
   Duration  1.72s (tests 97%, import 2%, transform 1%, worker 1%)
```

Exit code: 0 — the checks don't depend on the LLM proxy.

## `npm run typecheck`

```text
> ws1-homework-starter@0.1.0 typecheck
> tsc --noEmit
```

Exit code: 0

## `node docs/ai/ci/trace-gate.mjs --base origin/main --head HEAD --title "TASK-7 Whole-hour estimates" --key-pattern "TASK-[0-9]+"`

Run on `b4aeb98` **before** this evidence update; the expected red state: the previous evidence named `ae827be`,
and non-evidence files changed after it (the AC2 route tests and the required Agent-involvement field, added
after review).

```text
key TASK-7 (from the PR title)
7 commit(s), 0 with Assisted-by
::error::docs/evidence/TASK-7/whole-hours.md names ae827be, but code changed after it: .claude/rules/commits.md, .github/pull_request_template.md, app/api/tasks/route.test.ts, vitest.config.ts
::error::docs/evidence/TASK-7/whole-hours.md names ae827be, but code changed after it: .claude/rules/commits.md, .github/pull_request_template.md, app/api/tasks/route.test.ts, vitest.config.ts
::error::docs/evidence/TASK-7/whole-hours.md names aaee7d4, but code changed after it: .claude/rules/commits.md, .github/pull_request_template.md, AGENTS.md, app/api/tasks/route.test.ts, vitest.config.ts
trace gate: FAIL (3 error(s))
```

Exit code: 1 (expected; the gate goes green after this evidence commit — the green local and CI run results are
linked in the PR description)

`0 with Assisted-by` is intended: by the team rule `.claude/rules/commits.md`, commits carry no `Assisted-by`
trailer — the author is accountable; agent involvement is declared in the PR's (required) "Agent involvement"
section.

## What the tests cover (AC1–AC4)

- `lib/tasks.test.ts` → `describe("estimateHours (TASK-7)")`: boundary values `1`, `40` accepted; `0`, `41`,
  `1.5`, `"3"`, `"abc"` rejected with the exact message, nothing stored; absent field and explicit `null` →
  `estimateHours: null`.
- `app/api/tasks/route.test.ts` (new, review fix): AC2 — `POST /api/tasks` answers **201** for
  `{"title":"x","estimateHours":2}` and **422** for `{"title":"x","estimateHours":1.5}`; nothing stored on 422.

## Environment

- All checks above are pure local runs (`vitest` + in-memory SQLite, `tsc`, node script) — no LLM, no network.
- `--base origin/main` is the fork's `main` (the HW 1.1 merge is pushed), matching the CI run's base.

## Not verified

- AC2 over a live dev server (`curl` → 422/201): covered instead by direct route-handler tests
  (`app/api/tasks/route.test.ts`); the handler logic itself (`Response.json(createTask(db(), body), { status: 201 })`,
  `RuleViolation` → 422) is unchanged by this PR.
- Green CI run on the final PR head: happens after this evidence commit is pushed; the run link is collected in
  the PR description.
