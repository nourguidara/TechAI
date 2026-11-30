# TechStock AI

A conversational technology-shopping assistant for Tunisia. **React + Vite** provides the interface; **FastAPI** runs the Python shopping services. The assistant understands English, French and Arabic, searches retailer offers, compares listed specifications/prices in TND, remembers conversations and maintains each user's cart. Arabic uses a right-to-left layout.

The model runs locally through **Ollama + Qwen2.5 3B** by default. No OpenAI/OpenRouter key, Gmail account, private database or paid service is required for the local setup. Purchases are completed at retailer links; adding to the cart does not buy anything.

## What your teammate must install

| Requirement | Purpose |
| --- | --- |
| [Git](https://git-scm.com/downloads) | Clone and update this repository. |
| [Python 3.11](https://www.python.org/downloads/) | Recommended backend interpreter; install pip and virtual-environment support. |
| [Node.js](https://nodejs.org/en/download) 22.12+ or a newer supported LTS, with npm | Install/build/run the React frontend. React and Vite are installed by `npm ci`. |
| [Ollama](https://ollama.com/download) | Run the model locally on Windows, macOS or Linux. |
| An authenticator app | Google Authenticator, Microsoft Authenticator or another time-based TOTP app; no email delivery needed. |

Allow disk space for Python/Node dependencies and the [approximately 1.9 GB model](https://ollama.com/library/qwen2.5:3b). Local generation speed depends on the machine; a GPU is optional. Internet is needed for installation/model download and fresh retailer data. Ports **5173** (React), **8000** (API), **11434** (Ollama) and **1025** (local email capture) must be free.

## First setup: Windows PowerShell

Install the prerequisites above, open Ollama, then run:

```powershell
git clone https://github.com/nourguidara/TechAI.git
cd TechAI
python --version
node --version
npm --version
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
npm --prefix frontend ci
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
.\.venv\Scripts\python.exe -c "from backend.database import init_db; init_db()"
ollama pull qwen2.5:3b
.\.venv\Scripts\python.exe scripts/run.py
```

Using the virtual environment's Python directly avoids PowerShell activation-policy issues. Alternatively, `powershell -ExecutionPolicy Bypass -File scripts/setup.ps1` installs the Python/React dependencies and initializes the database while preserving an existing `.env`; install Ollama and pull the model separately.

## First setup: Linux / macOS

Install the prerequisites above. Start the Ollama application/service; if it is not already running, run `ollama serve` in another terminal. Then:

```sh
git clone https://github.com/nourguidara/TechAI.git
cd TechAI
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
npm --prefix frontend ci
test -f .env || cp .env.example .env
.venv/bin/python -c "from backend.database import init_db; init_db()"
ollama pull qwen2.5:3b
.venv/bin/python scripts/run.py
```

If Linux reports that `venv`/`ensurepip` is unavailable, install your distribution's Python venv package first. Do not run a second `ollama serve` when the service is already listening.

## Open the application

`python scripts/run.py`, using your virtual environment's Python, starts **React + Vite**, **FastAPI** and local SMTP capture in sandbox email mode. Stop them together with **Ctrl+C**. Ollama is a separate installed service and stays running.

- **React application:** http://127.0.0.1:5173
- **API documentation:** http://127.0.0.1:8000/docs
- **API health:** http://127.0.0.1:8000/health

On the sign-in screen:

1. Choose **Use an authenticator app instead**. Email codes require separately configured real SMTP.
2. Choose **Create an account** and use a password of at least 12 characters.
3. Enter the displayed setup key into your authenticator using a **time-based** account, then enter its six-digit code.
4. Save the eight recovery codes. Each recovery code works once.
5. Ask, for example, `Find Lenovo laptops under 3000 TND`, compare the cards, and add an item to the cart.

No real email is sent in the default sandbox configuration. Accounts, catalog and conversations are created locally; your teammate does not need your database or credentials. Preserve `data/*.auth.key` with the database when backing up an existing installation: it encrypts authenticator secrets. Sessions expire after 24 hours; signing out revokes the active session. There is no email password-reset flow.

## Model configuration

A fresh copy of `.env.example` contains:

```dotenv
LLM_PROVIDER=ollama
OLLAMA_BASE_URL=http://127.0.0.1:11434/v1
OLLAMA_MODEL=qwen2.5:3b
SHOPPING_MODEL_TIMEOUT_SECONDS=60
EMAIL_MODE=sandbox
```

**Existing checkouts:** copying is deliberately skipped when `.env` already exists. Set these values manually if switching from OpenAI/OpenRouter to local Ollama. Restart the backend after configuration changes.

Verify the installation with `ollama list` and `ollama run qwen2.5:3b "Reply OK only."`. First generation can take longer while the model loads. Ollama runs on your own machine and needs no API key for this model; model quality remains limited, so review recommendations against the retailer's listing.

Optional hosted alternatives: set `LLM_PROVIDER=openai` with your own funded `OPENAI_API_KEY`/`OPENAI_MODEL`, or `LLM_PROVIDER=openrouter` with your own `OPENROUTER_API_KEY`. OpenRouter currently requests `openrouter/free`; service availability and limits vary. Keys belong only in the ignored backend `.env`. The selected provider receives only its own credential.

## Product data and shopping behavior

A fresh repository contains no private or pre-filled real catalog. Searches read SQLite first. Missing/stale coverage, an explicit live check, or a request for cross-retailer prices can trigger bounded parallel discovery at **Spacenet** and **Scoop**. First live searches can take around a minute or longer; a blocked/unavailable retailer can yield partial or empty results.

To collect a small real laptop catalog before demonstrating the app:

```sh
# Use your virtual environment's Python; Windows: .\.venv\Scripts\python.exe
python -m scraping.refresh_catalog --retailer spacenet --category laptop --limit 3
```

Run this from the project root. The collector obeys robots rules, limits pages and stops on access/rate-limit blocks. Spacenet requests are spaced by at least ten seconds. Repeated refreshes update stored offers. Timestamps record observations; prices and stock can change. Missing specifications and exact stock quantities are not invented. Mytek access has been blocked in previous checks; Tunisianet bulk collection is disabled by the project's source policy.

A separate scheduler refreshes catalog data while the API is running. Set `CATALOG_AUTO_REFRESH=false` to disable it and `SHOPPING_LIVE_DISCOVERY=false` for cache-only searches. `SHOPPING_FRESH_HOURS` controls the recent-match shortcut; `CATALOG_MAX_AGE_HOURS` defaults to 48. `GET /shopping/catalog-status` reports the scheduler status for authenticated users.

The planner handles recognized constrained queries locally; other turns use at most one model decision: `SearchProducts`, `CompareShown` or `GeneralAnswer`. Python validates arguments and performs search/comparison. Cart mutations require user commands or buttons. Product cards group matching retailer offers and show source links, prices, stock observations and timestamps. Recommendations and GPU tiers are estimates, not benchmark guarantees.

`python -m sandbox.seed` supplies clearly labeled synthetic fixtures for the retained procurement API and tests; the React shopping search excludes those demo offers. Use real collection/live discovery for a React demo.

## Optional email and tracing

Authenticator login works without SMTP credentials. If you want actual email login codes, run `python scripts/configure_gmail.py` and enter your own Gmail address and Google app password locally, or configure your own SMTP provider in `.env`. Gmail app passwords require Google two-step verification. Real email mode sends actual messages; the launcher preserves its configured SMTP settings and does not start local capture. Sandbox purchase notifications are captured as `.eml` files under `data/mail/`.

LangSmith is optional. Configure `LANGSMITH_API_KEY`, `LANGSMITH_PROJECT` and `LANGSMITH_TRACING=true` only if you want tracing. Hidden input/output defaults reduce exported content; review any tracing configuration before using personal data. No trace service or hosted model key is needed for local operation.

## Architecture and retained procurement backend

```text
React + Vite -> FastAPI -> Python shopping planner/services -> SQLite
                              |                  |
                      LangChain + Ollama     Scrapling -> retailers
```

The repository also retains the academic **LangGraph + MCP** procurement API and its evaluations. This is separate from the React shopping/cart request path. It implements search/ranking, exact budget checks, product selection, an immutable proposal, separate human approval, an idempotent sandbox order and an email outbox. Its six typed tools use a backend-owned MCP stdio subprocess. Durable checkpoints, at most 12 counted actions and bounded retries constrain execution. React currently does not submit procurement proposals or orders. No retailer checkout/payment exists in either path.

| Directory / file | Contents |
| --- | --- |
| `frontend/` | React/Vite interface, translations, streaming client and tests. |
| `backend/` | FastAPI, accounts, shopping services, schemas, SQLite models and transactions. |
| `agent/`, `mcp_server/` | Retained bounded procurement graph and six typed MCP tools. |
| `scraping/` | Retailer discovery, validated parsing and catalog refresh. |
| `sandbox/` | Synthetic fixtures, scoped resets and local SMTP capture. |
| `tests/`, `eval/` | Automated checks, scenario definitions and evaluation runners. |
| `scripts/` | Launcher, Windows setup, email configuration, smoke demo and report builder. |
| `report.md`, `report.pdf` | Concise academic report; PDF is two pages. |
| `verification.md`, `errors.md`, `threat_model.md` | Verification history, failure handling and security boundaries. |

## Verification

```sh
# From the root, using the active virtual environment:
python -m pytest -q
npm --prefix frontend test
npm --prefix frontend run build
python -m eval.trajectory_eval
python -m eval.ranking_eval
python scripts/smoke_demo.py
```

The procurement trajectory runner uses real LangGraph/MCP/SQLite, a fixture parser and an email stub. It evaluates control flow, not live model accuracy. Ranking cases use synthetic data. The smoke demo uses an isolated database and actual local SMTP, never configured Gmail; it verifies separate selection/approval and duplicate prevention. `python -m eval.shopping_eval` audits example searches against your collected real catalog; empty-catalog cases do not imply quality scores. The opt-in paid OpenAI check is skipped unless `RUN_LIVE_OPENAI=1`.

Browser checks have exercised React account/TOTP enrollment, search, cart quantity changes, language/RTL, session reload and local-model replies. Earlier records in `verification.md`, `postmortem.md` and `eval/` are dated historical evidence and may describe older interfaces; they are not fresh catalog counts or current test totals.

## Optional Docker setup

Docker runs React, FastAPI, Mailpit and its own Ollama service. A host Python/Node/Ollama installation is unnecessary for this route. Create `.env` from `.env.example` once, then:

```sh
docker compose up --build -d
docker compose exec ollama ollama pull qwen2.5:3b
# Optional initial real catalog:
docker compose exec backend python -m scraping.refresh_catalog --retailer spacenet --category laptop --limit 3
```

Open React on port 5173, API docs on 8000, and Mailpit on 8025. Docker model data and SQLite persist in the `models` and `catalog` volumes. The backend reaches Ollama internally at `http://ollama:11434/v1`; host port 11434 is not published. CPU inference is the default; GPU passthrough requires additional Docker configuration. `docker compose down` stops services while retaining those volumes. Full image/startup validation depends on an available Docker engine.

## Troubleshooting and updates

- **Ollama connection failed:** start its application/service, check `ollama list`, and pull the exact model named in `.env`. Backend restarts are required after `.env` changes.
- **Node/npm missing or incompatible:** install Node.js 22.12+ or a newer supported LTS, reopen the terminal and run `npm --prefix frontend ci`.
- **Frontend dependencies missing:** run `npm --prefix frontend ci` from the root. The launcher stops before starting services when the Vite installation is absent.
- **Missing Python modules:** use the same virtual environment for pip and the launcher. Run `python -m pip check` to inspect dependency compatibility.
- **Email configuration error at signup:** choose **Use an authenticator app instead**. Local capture does not deliver login codes to an inbox.
- **No products:** collect real offers or enable live discovery; demo seeding alone does not populate the React catalog. Check budget, specifications, observation age and source availability.
- **Port in use:** stop the earlier project launcher/dev server you own. Vite uses strict port 5173, so it will not silently switch to another port.
- **Slow or unavailable model:** constrained literal searches/basic comparisons remain available; open-ended answers need the configured model. Increase the local timeout only within its supported maximum of 60 seconds, or choose another provider.

For later updates: `git pull --ff-only`, reinstall changed Python dependencies and run `npm --prefix frontend ci`, then restart. Preserve your local `.env` and database/authentication key; never share or commit credentials, databases, captured emails, node_modules, model downloads or trace links. Teammates pull their own Ollama model and create their own account.
