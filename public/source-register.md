# Source and version register

Verified: **18 December 2026**. Official documentation can change after this date; recheck it before upgrading dependencies. No third-party tutorials or unverifiable social posts are used as course authorities.

## Dependency evidence

| Package | Installed version | Evidence |
|---|---|---|
| langchain | 1.7.0 | PyPI JSON API, pip install, requirements.lock |
| langgraph | 1.3.4 | PyPI JSON API, pip install, requirements.lock |
| langchain-openai | 1.8.11 | PyPI JSON API, pip install, requirements.lock |
| langgraph-checkpoint-sqlite | 3.2.0 | PyPI JSON API, pip install, requirements.lock |

The listed versions were the stable releases reported by each PyPI package JSON endpoint at authoring time. This is a date-bounded observation, not a permanent latest-version claim. The optional provider model is a configurable example, not a claim about the newest or best model. Its paid API path is not included in the no-key test suite.

## Authorities

- [LangChain overview](https://docs.langchain.com/oss/python/langchain/overview) — create_agent, the agent harness, and the relationship to LangGraph.
- [LangGraph quickstart](https://docs.langchain.com/oss/python/langgraph/quickstart) — Compiling and running an explicit graph.
- [Python 3.12: typing](https://docs.python.org/3.12/library/typing.html#typing.TypedDict) — Runtime limits of type hints and TypedDict.
- [Pydantic: fields and constraints](https://pydantic.dev/docs/validation/latest/concepts/fields/) — Runtime validation and field limits.
- [LangChain structured output](https://docs.langchain.com/oss/python/langchain/structured-output) — response_format, provider and tool strategies, structured_response.
- [LangChain tools](https://docs.langchain.com/oss/python/langchain/tools) — Typed tools, descriptions, context, and state.
- [LangChain middleware](https://docs.langchain.com/oss/python/langchain/middleware/overview) — Hooks around model and tool execution.
- [Retrieval in the current LangChain documentation](https://docs.langchain.com/oss/python/deepagents/retrieval) — Official retrieval page; the former LangChain retrieval URL redirects here. No Deep Agents dependency is required by these labs.
- [LangChain context engineering](https://docs.langchain.com/oss/python/langchain/context-engineering) — Context selection, messages, tools, and runtime data.
- [LangGraph Graph API](https://docs.langchain.com/oss/python/langgraph/graph-api) — State, reducers, nodes, conditional edges, Send, and execution.
- [LangGraph persistence](https://docs.langchain.com/oss/python/langgraph/persistence) — Thread checkpoints versus cross-thread stores.
- [LangGraph interrupts](https://docs.langchain.com/oss/python/langgraph/interrupts) — Pause/resume semantics, serialisable payloads, and replay-safe side effects.
- [LangGraph streaming](https://docs.langchain.com/oss/python/langgraph/streaming) — State updates and message stream modes.
- [LangChain MCP](https://docs.langchain.com/oss/python/langchain/mcp) — External tool connections and the current MCP integration.
- [MCP security best practices](https://modelcontextprotocol.io/docs/2026-07-28/tutorials/security/security_best_practices) — Protocol threat boundaries, SSRF, and security controls.
- [LangChain guardrails](https://docs.langchain.com/oss/python/langchain/guardrails) — Middleware-based validation and filtering.
- [OWASP: prompt injection](https://genai.owasp.org/llmrisk/llm01-prompt-injection/) — Direct and indirect injection, impact, and layered mitigation.
- [LangGraph testing](https://docs.langchain.com/oss/python/langgraph/test) — Fresh graph instances, checkpointers, and graph-level tests.
- [LangSmith observability](https://docs.langchain.com/oss/python/langgraph/observability) — Tracing and debugging LangGraph executions.
- [Google SRE: monitoring distributed systems](https://sre.google/sre-book/monitoring-distributed-systems/) — Operational monitoring and actionable signals; a stable foundational reference.
- [Docker multi-stage builds](https://docs.docker.com/build/building/multi-stage/) — Build/runtime separation in the course image.
- [Docker Desktop for Windows](https://docs.docker.com/desktop/setup/install/windows-install/) — Installation prerequisites and Windows setup.
- [PyPI: LangChain 1.7.0](https://pypi.org/project/langchain/1.7.0/) — Exact installed course dependency release.
- [PyPI: LangGraph 1.3.4](https://pypi.org/project/langgraph/1.3.4/) — Exact installed course dependency release.
- [PyPI: LangChain OpenAI 1.8.11](https://pypi.org/project/langchain-openai/1.8.11/) — Exact installed provider integration release.
- [PyPI: SQLite checkpointer 3.2.0](https://pypi.org/project/langgraph-checkpoint-sqlite/3.2.0/) — Exact installed checkpointer integration release.
- [OWASP: authorisation](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html) — Least privilege, deny by default, and permissions on every request.
- [OWASP: multi-tenant security](https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html) — Tenant context, database isolation, cache boundaries, and data protection.
- [Python 3.12: SQLite](https://docs.python.org/3.12/library/sqlite3.html) — Transactions, parameterised statements, and local persistence.
- [Google SRE: service-level objectives](https://sre.google/sre-book/service-level-objectives/) — Objectives and indicators for operating a service.
- [Google SRE: handling overload](https://sre.google/sre-book/handling-overload/) — Load shedding, bounded queues, and failure containment.
- [LangGraph subgraphs](https://docs.langchain.com/oss/python/langgraph/use-subgraphs) — Nested workflows, state boundaries, and persistence.
- [LangSmith evaluation](https://docs.langchain.com/langsmith/evaluation) — Datasets, offline evaluation, and online evaluation.

## Lesson-level traceability

- **01 / What an enterprise agent actually is**: [LangChain overview](https://docs.langchain.com/oss/python/langchain/overview)
- **01 / Your environment, from zero**: [LangGraph quickstart](https://docs.langchain.com/oss/python/langgraph/quickstart)
- **02 / Enough Python to read agent code**: [LangGraph Graph API](https://docs.langchain.com/oss/python/langgraph/graph-api); [Python 3.12: typing](https://docs.python.org/3.12/library/typing.html#typing.TypedDict); [Pydantic: fields and constraints](https://pydantic.dev/docs/validation/latest/concepts/fields/)
- **02 / Messages, models & structured output**: [LangChain structured output](https://docs.langchain.com/oss/python/langchain/structured-output)
- **03 / Tools are security boundaries**: [LangChain tools](https://docs.langchain.com/oss/python/langchain/tools); [OWASP: authorisation](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html)
- **03 / The agent loop & execution budgets**: [LangChain middleware](https://docs.langchain.com/oss/python/langchain/middleware/overview)
- **04 / RAG, from documents to evidence**: [Retrieval in the current LangChain documentation](https://docs.langchain.com/oss/python/deepagents/retrieval); [OWASP: prompt injection](https://genai.owasp.org/llmrisk/llm01-prompt-injection/)
- **04 / Context engineering & retrieval evaluation**: [LangChain context engineering](https://docs.langchain.com/oss/python/langchain/context-engineering); [OWASP: prompt injection](https://genai.owasp.org/llmrisk/llm01-prompt-injection/)
- **05 / StateGraph: state, nodes & edges**: [LangGraph Graph API](https://docs.langchain.com/oss/python/langgraph/graph-api)
- **05 / Conditional routing, reducers & limits**: [LangGraph Graph API](https://docs.langchain.com/oss/python/langgraph/graph-api)
- **06 / Threads, checkpoints & long-term memory**: [LangGraph persistence](https://docs.langchain.com/oss/python/langgraph/persistence)
- **06 / Replay, retry & idempotent effects**: [LangGraph interrupts](https://docs.langchain.com/oss/python/langgraph/interrupts); [Python 3.12: SQLite](https://docs.python.org/3.12/library/sqlite3.html)
- **07 / Interrupts & human decisions**: [LangGraph interrupts](https://docs.langchain.com/oss/python/langgraph/interrupts)
- **07 / Streaming & the user experience**: [LangGraph streaming](https://docs.langchain.com/oss/python/langgraph/streaming)
- **08 / Parallel branches, Send & subgraphs**: [LangGraph Graph API](https://docs.langchain.com/oss/python/langgraph/graph-api); [LangGraph subgraphs](https://docs.langchain.com/oss/python/langgraph/use-subgraphs)
- **08 / Specialists, handoffs & MCP**: [LangChain MCP](https://docs.langchain.com/oss/python/langchain/mcp); [MCP security best practices](https://modelcontextprotocol.io/docs/2026-07-28/tutorials/security/security_best_practices); [OWASP: authorisation](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html)
- **09 / Prompt injection & trust boundaries**: [LangChain guardrails](https://docs.langchain.com/oss/python/langchain/guardrails); [OWASP: prompt injection](https://genai.owasp.org/llmrisk/llm01-prompt-injection/); [MCP security best practices](https://modelcontextprotocol.io/docs/2026-07-28/tutorials/security/security_best_practices)
- **09 / Identity, privacy & auditability**: [LangGraph persistence](https://docs.langchain.com/oss/python/langgraph/persistence); [OWASP: multi-tenant security](https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html); [OWASP: authorisation](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html); [LangChain tools](https://docs.langchain.com/oss/python/langchain/tools)
- **10 / Build an evaluation system**: [LangGraph testing](https://docs.langchain.com/oss/python/langgraph/test); [LangSmith evaluation](https://docs.langchain.com/langsmith/evaluation)
- **10 / Traces, metrics & cost attribution**: [LangSmith observability](https://docs.langchain.com/oss/python/langgraph/observability); [Google SRE: monitoring distributed systems](https://sre.google/sre-book/monitoring-distributed-systems/)
- **11 / Containers, services & release discipline**: [Docker multi-stage builds](https://docs.docker.com/build/building/multi-stage/); [Docker Desktop for Windows](https://docs.docker.com/desktop/setup/install/windows-install/)
- **11 / Reliability, incident response & migrations**: [LangGraph persistence](https://docs.langchain.com/oss/python/langgraph/persistence); [Google SRE: service-level objectives](https://sre.google/sre-book/service-level-objectives/); [Google SRE: handling overload](https://sre.google/sre-book/handling-overload/)
- **12 / Build the support operations workflow**: [LangGraph testing](https://docs.langchain.com/oss/python/langgraph/test)
- **12 / Expert review & your next projects**: [LangChain overview](https://docs.langchain.com/oss/python/langchain/overview)

## Scope and verification limits

Teaching explanations and recommendations are original applications of these sources. Fixture policies, code exercises, time estimates, source-ID labels, release thresholds, and architecture choices are instructional designs, not facts attributed to LangChain. The architecture map is a simulation of the reference pattern. Checkpointing is attached to a graph and occurs across steps; its placement in the map is conceptual, not a separate required LangGraph node.

The source at the former LangChain retrieval URL redirects to the current Deep Agents retrieval page; the current page is linked directly. The labs do not require the Deep Agents SDK. Foundational Python, OWASP, MCP, Docker, and SRE references are the current official pages checked for continued relevance; original publication dates may be older.

To reproduce dependency resolution, create a clean Python 3.12 environment, install requirements.lock, run pip check, and run the test suite. To upgrade, recheck the official documentation, refresh requirements.in/requirements.lock deliberately, and rerun graph, provider, and container validation.
