# Stage 2 independent review

Pinned audit `141ee520a712e8b1f751b7f620f1220d7785477a`

Survived: 1 | Disproved: 5 | Vetoed: 1

WORKFLOW_ACTIONS_LOCK_NEEDED: no

Reviewed all six Stage 1 files. Counts include the three audit entries, one performance lead and three CI considerations. No source, test, workflow or API edits. All 12 Python and 5 Node tests passed locally.

Victim-Sleep Veto Rule applied. No victim sleeps found. test_query_timeout_is_bounded_and_reported injects TimeoutExpired and the stalled bridge test uses queueMicrotask. Preserve the 5 s subprocess bound and 10 s bridge timer.

## hello removal (vetoed)

`audit.json#1`

At src/eelsystemd/main.py:19-21, @eel.expose registers hello. With Eel 0.18.2, eel._exposed_functions.get("hello") is main.hello evaluated to True. The bundled bridge in eel.ts uses py_systemctl only. Repository search cannot exclude external JS calls or Python imports. Keep the name, signature, registration and output.

## Shared subprocess fixture (disproved)

`audit.json#2`

In tests/test_main.py:51-93 each executable exercises a distinct part of py_systemctl. One checks argv and locale against fixture output, one overrides inherited colors, and one emits CR and invalid UTF-8. A helper would still need per-case scripts and environment settings and would run all three processes. The missing-command test needs an empty directory. Repeated setup alone justifies neither merging cases nor adding indirection.

## Shared sort type (disproved)

`audit.json#3`

Main.tsx:8,17,38 uses private UnitSort for optional React state. isUnitColumn guards TableView changes before passing state to visibleUnits in units.ts:33-49. The exported parameter already accepts that structure and inline descriptors in units.test.mjs exercise both directions. No mismatch or runtime cost was found. Adding an export solely to share one line is low-value churn.

## Empty search in visibleUnits (survived)

`10wh.md`

Main starts with an empty query and recomputes on new snapshots. Only for a normalized empty needle, use units.filter(() => true) to skip per-row string work. Keep the existing sort, tie-breaker and nonempty path. Reject slice() as proposed. For a valid row r, parseSnapshot([, r]) succeeds because every skips holes. On this input visibleUnits with empty query returns [r], slice preserves a hole and length 2, and the constant filter returns [r]. Keep a fresh result so sorting cannot mutate the input.

Node v24.22.3, unsorted empty query. Generated worker rows as in 10wh.md. Compared visibleUnits(rows, "") with each copy operation, checking deep equality and fresh array identity outside timing on dense inputs. Used performance.now with a length check per call, 6 warmup pairs and 20 measured pairs alternating order. Each sample covered 100000 rows, either one large call or 200 calls on the first 500 rows.

Geometric mean speedup (lower 95% endpoint using exp(mean log ratio - 2.093 * sample SD / sqrt(20))) for the constant filter was 2.81x (2.71x) at 100000 rows and 3.27x (3.11x) at 500. Dense slice measured 32.83x and 75.54x respectively but failed sparse equivalence. These timings isolate filtering and exclude sorting, rendering and the bridge.

## Poetry environment cache (disproved)

`ci-wins.md`

In .github/workflows/ci.yml the backend provisions Python 3.14 before installing Poetry via pipx. The single local 3.12 pair reused a directory and omitted remote cache transfer, provisioning and invalidation. It cannot establish a repeatable CI gain or a shorter critical path with the frontend running independently. Keep lock checking and installation.

## Yarn cache (disproved)

`ci-wins.md`

The Node 24 job runs yarn install --frozen-lockfile in src/eelsystemd/web. No measured restore versus install comparison supports changing this job.

## Remove standalone typecheck (disproved)

`ci-wins.md`

package.json runs tsc --noEmit separately from parcel build src/index.html. The .parcelrc validator targets TS and TSX but does not establish equivalent project coverage. Retain both checks.
