# CI execution time

One measured opportunity in .github/workflows/ci.yml. Reuse the Poetry environment on a matching OS, Python version, Poetry version and poetry.lock. Keep the lock check and install step on cache hits. Ensure Poetry is available before setup-python attempts Poetry cache discovery.

Codex Cloud, Python 3.12.14, Poetry 2.5.3, one cold/warm pair. With POETRY_CACHE_DIR and POETRY_VIRTUALENVS_PATH set to separate empty temporary paths, run twice in the same checkout:

    time uv tool run --from 'poetry>=2,<3' poetry install --no-interaction

Cold (12 installs) 6.878 s, warm (zero dependency operations) 1.872 s. Gross saving 5.006 s per backend hit. Both runs include the uv launcher and project install. Runner queue time, Poetry provisioning and remote cache transfer are excluded. Check restore cost against this margin on CI Python 3.14. Parallel frontend work can mask the saving in elapsed workflow time.

The Node 24 job has no explicit Yarn cache for src/eelsystemd/web/yarn.lock. No measured saving claimed. Parcel has a TypeScript validator, but its coverage is unverified against tsc --noEmit. Retain both checks. Each job runs once with a 15 minute timeout and cancellation by ref. No serial job cap, Nix, Cargo, duplicate bundle build or explicit tool compilation. All uses entries are release tags. Workflow and actions.lock remain unchanged.

WORKFLOW_ACTIONS_LOCK_NEEDED: no
