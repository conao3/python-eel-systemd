# Stage 1 audit

Audit only. Independent verification required before removal.

Full review covers main.py, all eight files under web/src, both test files and the list-units fixture. The 12 Python and 5 Node tests passed ten times each. See baseline.json for timings.

## 1. possible legacy API

src/eelsystemd/main.py:19-21

hello prints its argument. No repository caller references it. Eel exposes it to JavaScript, so external use remains possible. Check bridge compatibility requirements before considering removal.

## 2. duplicated logic

tests/test_main.py:51-93

Three tests create an executable systemctl in a temporary directory, set mode 0700 and override PATH. Only the setup is shared. Preserve separate checks for command and locale, forced colors, and byte decoding.

## 3. duplicated type

src/eelsystemd/web/src/components/Main.tsx:8 and src/eelsystemd/web/src/units.ts:36

UnitSort and the visibleUnits sort argument define the same column and direction contract. Check that both callers can use a single exported type with yarn typecheck.

## Negative checks

No findings for tests that cannot fail, redundant wrappers, comments repeating code, fixed sleeps, confirmed runtime bugs. The subprocess test compares against the parser to check transport. Separate fixture assertions check parser output independently. The five-second subprocess limit and ten-second bridge timer bound failures. Tests simulate timeouts without waiting. Comments explain delimiter, decoding and Eel behavior.
