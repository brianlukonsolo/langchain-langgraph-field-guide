<p align="center"><img src="public/brand.png" alt="LangChain / LangGraph Field Guide — Brian Lukonsolo" width="100%"></p>

<p align="center">🌐 <strong><a href="https://brianlukonsolo.github.io/langchain-langgraph-field-guide/">Open the live course →</a></strong><br>Automatically updated whenever changes are pushed to <code>main</code>.</p>

<p align="center"><strong>Understand the system. Build agents you can explain.</strong><br>A hands-on course by <a href="https://github.com/brianlukonsolo">Brian Lukonsolo</a>.</p>

<p align="center">📚 12 modules · 24 lessons · 🧪 6 executable labs · 🐳 Docker · 🧭 Interactive architecture</p>

A comprehensive introduction to engineering enterprise AI agents with **LangChain 1.7.0** and **LangGraph 1.3.4**. Start with Python and model interfaces, then work through tools, retrieval, explicit graph state, durable execution, human review, security, evaluation, and production operations.

The course combines roughly **9,700 words** of original teaching material with exercises, worked solutions, knowledge checks, and a runnable support-operations capstone. The frontend is a restrained, responsive learning environment with terminal-style examples, search, and locally saved progress.

Choose **Light**, **Paper**, or **Dark** in the header. Paper is the default, and your browser remembers your choice. The live site updates automatically after each push to `main`.

**Source snapshot: 18 December 2026.** Framework explanations link to official documentation; security and operations material links to primary OWASP, MCP, Python, Docker, and Google SRE references. See the [source and version register](docs/sources.md). “Latest” is date-bounded: dependencies are pinned so your course stays reproducible.

![Course desktop preview](docs/screenshot.png)

## 🚀 Start the course

Read the **[live GitHub Pages edition](https://brianlukonsolo.github.io/langchain-langgraph-field-guide/)** without installing anything. The Python labs run locally or in Docker. See [Pages deployment instructions](docs/github-pages.md) to publish future updates.

Install and start [Docker Desktop](https://docs.docker.com/desktop/setup/install/windows-install/), with a working Linux-container backend. Then:

```sh
git clone https://github.com/brianlukonsolo/langchain-langgraph-field-guide.git
cd langchain-langgraph-field-guide
docker compose up --build -d
```

Open **[localhost:8080](http://localhost:8080)**. No API key is required to read the course, use the architecture explorer, or run the deterministic labs.

```sh
docker compose ps
docker compose logs course
docker compose down
```

The frontend container runs as an unprivileged user, binds to localhost, uses a read-only filesystem, and includes an HTTP health check. The browser app contains no provider keys and does not execute arbitrary Python. Code panels are copyable examples to run locally.

### Without Docker

Use Node 22 and npm:

```sh
npm ci
npm run dev
# Open the localhost URL printed by Vite.
```

## 🧭 The learning path

| Module | Focus | What you will practise |
|---|---|---|
| 01 · Foundations | System contracts and setup | Choose workflows versus autonomy; run your first graph |
| 02 · Python & models | Types, validation, messages, schemas | Build a validated model boundary |
| 03 · Tools & loops | Narrow tools and execution budgets | Scope capabilities and stop unbounded work |
| 04 · Retrieval & context | Ingestion, evidence, ranking, grounding | Separate retrieval quality from answer quality |
| 05 · Graph orchestration | StateGraph, edges, reducers | Trace control flow and reason about concurrent writes |
| 06 · Memory & durability | Threads, checkpoints, replay | Resume a process and deduplicate effects |
| 07 · Human oversight | Interrupts, approval, streaming | Pause before a write and handle rejection |
| 08 · Advanced patterns | Send, subgraphs, specialists, MCP | Bound parallel and delegated work |
| 09 · Security | Injection, identity, isolation, privacy | Enforce trust outside the model |
| 10 · Evaluation | Datasets, tests, tracing, metrics | Establish evidence for a release |
| 11 · Production | Containers, SLOs, incidents, migration | Plan deployment and failure recovery |
| 12 · Capstone | Support workflow and expert review | Defend the architecture with tests and tradeoffs |

Each lesson includes a learning objective, detailed explanation, code, an assignment, a worked solution, a knowledge check with feedback, and primary references. Guided study is about 17 hours; building the projects and gaining operational expertise takes additional practice. Progress is stored in your browser only and is not a certification.

Prefer reading in GitHub? The [complete written course](docs/course.md) contains every lesson, example, assignment, answer, and reference.

## 🎨 Architecture infographic

The interactive map explains each boundary and simulates approval, rejection, and missing-evidence paths. It is explicitly labelled as a browser simulation. The standalone SVG stays crisp when enlarged or printed.

![Enterprise agent architecture](public/architecture.svg)

[Download/open the detailed SVG](public/architecture.svg) · [Inspect primary references](docs/sources.md)

## 🧪 Run the Python labs

Use **Python 3.12**. These Windows PowerShell commands do not require environment activation:

```powershell
python -m venv .venv
.venv/Scripts/python.exe -m pip install -r requirements.lock
.venv/Scripts/python.exe -m pytest -q
.venv/Scripts/python.exe -m labs.hello_graph
.venv/Scripts/python.exe -m labs.retrieval
.venv/Scripts/python.exe -m labs.budgets
.venv/Scripts/python.exe -m labs.parallel
.venv/Scripts/python.exe -m labs.capstone --ticket T-42 --decision approve
```

On macOS/Linux, use `.venv/bin/python` in place of `.venv/Scripts/python.exe`.

| Lab | Module | Key required? |
|---|---|---|
| First typed StateGraph | `labs.hello_graph` | No |
| Tenant-scoped lexical retrieval | `labs.retrieval` | No |
| Calls and token budget ledger | `labs.budgets` | No |
| Dynamic fan-out and reducer | `labs.parallel` | No |
| Durable reviewed workflow | `labs.capstone` | No |
| Real model agent and policy tool | `labs.live_agent` | Yes, optional |

The containerised Python test environment is opt-in:

```sh
docker compose --profile labs run --build --rm labs
```

### ⏸️ Pause, close the process, and resume

```powershell
.venv/Scripts/python.exe -m labs.capstone --ticket T-99 --decision pause
# Close this Python process; the pending review remains in course.sqlite.
.venv/Scripts/python.exe -m labs.capstone --ticket T-99 --decision approve
.venv/Scripts/python.exe -m labs.capstone --ticket T-100 --decision reject
.venv/Scripts/python.exe -m labs.capstone --ticket T-101 --tenant unknown
```

Use a new ticket ID for a new proposal. The CLI reopens existing workflow state for the same tenant/ticket. `course.sqlite` stores checkpoints; `resolutions.sqlite` stores the local business-effect ledger. Both are gitignored. The demo records a resolution; it does not transfer money or contact customers.

### Optional live model lab

Set `OPENAI_API_KEY` in the local Python process environment, then run `python -m labs.live_agent` using the virtual environment. `COURSE_MODEL` optionally selects a model available to your provider account; the default is `gpt-4.1-mini`, a configurable example rather than a newest-model claim. Provider calls can incur usage charges. Do not commit keys or put them into frontend variables. The `.env.example` file documents the variable; the local Python lab does not automatically load `.env`.

## 🔬 Verification

```sh
npm ci
npm run build
npx playwright install chromium
npm test
```

To run browser tests against the actual container in PowerShell:

```powershell
$env:COURSE_URL = 'http://127.0.0.1:8080'
npm test
Remove-Item Env:COURSE_URL
```

See the [validation record](docs/validation.md) for the checks performed on this release. Tests cover all lesson routes, mobile navigation, search, progress persistence, quiz feedback, architecture decisions, tenant filtering, malformed approvals, process restart, and a crash after the effect commits. The GitHub Actions workflow is configured to repeat build, browser, Python, and Docker checks without provider credentials; its first hosted run was blocked before execution by an account billing lock. Local verification passed.

## 🏗️ What “enterprise” means here

This course teaches enterprise engineering boundaries; it does not claim that a tutorial container is a finished enterprise platform. The capstone uses fixture policies, lexical retrieval, deterministic drafting, and a local trusted CLI. Its SQLite ledger demonstrates idempotency for a local recorded resolution.

The [capstone rubric](docs/capstone-rubric.md) asks you to implement authenticated reviewer and thread ownership, production persistence, live-model evaluation, scoped retrieval, proposal expiry, load testing, and operational controls. A remote business effect needs idempotency at the receiving service. An approval boolean is not an authentication mechanism.

## 🛠️ Project layout

```text
src/                  Course UI, original lesson data, source registry
public/               Generated logo, detailed SVG, downloadable source register
labs/                 Six runnable Python labs and optional lab Dockerfile
tests/                Policy/recovery tests and desktop/mobile browser tests
docs/course.md        Full course exported for GitHub/offline reading
docs/sources.md       Source-to-lesson traceability and dependency evidence
scripts/              Course export, source checks, screenshot capture
Dockerfile            Multi-stage, unprivileged static frontend
compose.yaml          Local frontend and opt-in lab runner
requirements.in       Deliberate direct Python pins
requirements.lock     Resolved Python dependency versions
```

To edit lessons, update `src/course.js` and `src/sources.js`, then run `node scripts/export-course.mjs`. Recheck official sources before changing APIs or pins. Keep examples, sources, and exported Markdown in sync.

## 🖋️ Credits & licence

Created for and credited to **Brian Lukonsolo**. Independent educational project; not affiliated with or endorsed by LangChain, OpenAI, or Docker. Software and original course material: [MIT](LICENSE). Third-party documentation remains owned by its respective authors.

The README banner was generated with the built-in image-generation tool. Its [final prompt and provenance](docs/brand.md) are included; the source asset lives in `public/brand.png`.
