// Original teaching material. API references verified 18 December 2026.
export const modules = [
  ['01','Foundations','Think in systems before agents','mint'],
  ['02','Python & model interfaces','Build your first typed model boundary','mint'],
  ['03','Tools & agent loops','Give a model useful, bounded capabilities','mint'],
  ['04','Retrieval & context','Ground answers in authorised evidence','blue'],
  ['05','Graph orchestration','Make control flow explicit','blue'],
  ['06','Memory & durability','Resume work without duplicating effects','blue'],
  ['07','Human oversight','Put approval where the risk is','amber'],
  ['08','Advanced orchestration','Parallelise only what should be parallel','amber'],
  ['09','Security & isolation','Defend the application boundary','amber'],
  ['10','Evaluation & observability','Measure behaviour, not just fluency','purple'],
  ['11','Production operations','Ship a service you can operate','purple'],
  ['12','Capstone & expert review','Defend every design decision','purple'],
].map(([id,title,description,color])=>({id,title,description,color}));

const lesson = (module, slug, title, minutes, outcome, sections, code, exercise, solution, question, options, answer, reason, source) => ({module,slug,title,minutes,outcome,sections,code,exercise,solution,question,options,answer,reason,source});

export const lessons = [
lesson('01','systems','What an enterprise agent actually is',25,
'Distinguish model, tool, harness, workflow, and operational service.',[
['Start with a business contract','An agent is a system that lets a model choose some of its next actions. A language model generates tokens; it does not automatically gain trusted access to customer records, reliable memory, or permission to move money. The harness supplies tools, messages, termination rules and policy. The surrounding service owns identity, persistence, monitoring, and incident response. Define the useful outcome first: resolve a support ticket using approved policy, cite the policy, and request approval before proposing a refund.'],
['Choose the smallest useful amount of autonomy','Use an ordinary function for known arithmetic and a deterministic workflow when the steps are known. Use an agent loop when the choice of tool or next step depends on ambiguous input. LangChain provides a configurable create_agent harness; LangGraph gives you explicit state and control flow. They work together: the harness runs on LangGraph. More autonomous steps create more opportunities for cost, latency, and failure.'],
['The contract you will build','Our reference system retrieves tenant-scoped policies, drafts a grounded answer, and pauses for a human before recording an approved resolution. The no-key capstone uses deterministic drafting so that you can inspect the control plane. The optional live-model lab teaches model interaction separately. Neither is a complete enterprise deployment: you will design the authentication, database, and operational extensions in later exercises.']
],`# A service contract comes before the framework.
request = {"tenant": "acme", "ticket": "T-42", "question": "refund policy"}
acceptance = {
    "evidence_required": True,
    "human_review_required": True,
    "cross_tenant_results": 0,
    "max_model_calls": 4,
}
print(request, acceptance)`,
'Write a one-page contract for a support agent. Specify the allowed reads, allowed writes, success metric, and conditions for escalation.',
'A defensible contract allows tenant-scoped policy reads, forbids payment writes, and permits a proposed resolution only after approval. Measure correct policy citations and successful task completion. Escalate when evidence is missing, identity is uncertain, the budget is exhausted, or a requested action exceeds policy. A fluent answer alone is not success.',
'Who decides whether a tool may access a customer record?', ['The application using verified identity and policy','The model, based on its confidence','The retrieved document'],0,
'The application must enforce access. Model confidence and document instructions cannot grant permission.','https://docs.langchain.com/oss/python/langchain/overview'),
lesson('01','setup','Your environment, from zero',35,
'Install an isolated Python environment and run a real graph without a model key.',[
['Learn the terminal vocabulary','A terminal runs commands in your current folder. Python is the language used by the labs. A virtual environment gives this project its own installed packages; it prevents a library upgrade here from breaking another project. Node builds the browser app. Docker packages dependencies into an image, and a container runs that image. You can use the course without any cloud account or API key.'],
['Reproducibility is a feature','Use Python 3.12 and the committed requirements.lock. requirements.in records deliberate direct pins; the lock records resolved transitive versions. Run commands from the repository root. The Windows commands below call the environment’s Python directly, so no activation or PowerShell execution-policy change is required. On Linux or macOS use .venv/bin/python instead.'],
['Separate the course from model execution','The frontend is a static learning environment. Its terminal panels display copyable examples; they do not execute arbitrary code in the browser. Python labs run on your machine or in the optional lab container. Keep provider keys in the shell environment used by Python, never in Vite-prefixed variables, source files, screenshots, or commits. Run the tests before editing a lab to establish a known baseline.']
],`# Windows PowerShell, repository root
python -m venv .venv
.venv/Scripts/python.exe -m pip install -r requirements.lock
.venv/Scripts/python.exe -m pytest -q
.venv/Scripts/python.exe -m labs.hello_graph

# Course UI (Docker Desktop must be running)
docker compose up --build -d
# Open http://localhost:8080`,
'Run the hello graph. Change its greeting and run it again. Explain which dependencies belong to the browser and which belong to Python.',
'hello_graph should print a greeting returned by a compiled StateGraph. The browser needs the built static bundle; Python needs LangChain and LangGraph. A Docker image stores those dependencies in layers, while the Compose service describes how to run the image. Record your Python version and test output before modifying the capstone.',
'Where should OPENAI_API_KEY live?', ['In the backend process environment','In src/main.js','In a public README example with a real value'],0,
'The browser bundle is public. Read the key only from a backend or local Python process.','https://docs.langchain.com/oss/python/langgraph/quickstart'),
lesson('02','python','Enough Python to read agent code',40,
'Understand dictionaries, functions, type hints, validation, and asynchronous boundaries.',[
['Values move through functions','A dictionary maps keys to values. A function accepts input and returns output. In these labs nodes accept a state dictionary and return a partial update. Returning a new dictionary makes changes explicit and easy to test. A list holds ordered values, and a class can describe richer structured data. Start with labs.hello_graph and follow one value from the input through the node to the returned state.'],
['Hints are not validation','TypedDict describes dictionary structure for your editor and type checker. It does not reject malicious or incomplete runtime input. Use Pydantic or equivalent validation at service boundaries, including length limits, allowed enums, and required fields. Domain checks still belong in code: a syntactically valid tenant string does not prove that the caller belongs to that tenant.'],
['Async is about waiting','An async function can yield while waiting on a provider or database. await schedules that wait without blocking other tasks on the event loop. It does not make CPU-intensive work free and it does not automatically bound concurrency. Keep blocking libraries outside an async request handler or use a suitable thread worker. Always give remote calls deadlines and propagate cancellation where supported.']
],`from typing import TypedDict
from pydantic import BaseModel, Field

class TicketInput(BaseModel):
    question: str = Field(min_length=1, max_length=2000)

class State(TypedDict):
    question: str
    answer: str

def draft(state: State) -> dict:
    return {"answer": f"Question received: {state['question']}"}

validated = TicketInput(question="Where is the refund policy?")
print(draft({"question": validated.question, "answer": ""}))`,
'Add a ticket_id field constrained to 1–64 characters. Try an empty question and confirm that validation rejects it.',
'Add ticket_id: str = Field(min_length=1, max_length=64) to TicketInput. Constructing TicketInput with question="" raises ValidationError before graph execution. Catch validation errors at the transport boundary and return a useful 4xx response; do not feed a stack trace back to the model.',
'Does TypedDict reject a missing key at runtime?', ['No; validate inputs at the boundary','Yes, before every node runs','Only when Docker is used'],0,
'Type hints guide tooling; runtime validation is a separate concern.','https://docs.langchain.com/oss/python/langgraph/graph-api'),
lesson('02','models','Messages, models & structured output',40,
'Build a model interface whose results can be validated and evaluated.',[
['Messages are a protocol','A system message sets application instructions. User messages carry requests. Assistant messages may contain text or tool calls, and tool messages return observations linked to those calls. Preserve that relationship when trimming histories. Randomly deleting a tool result can leave an invalid message sequence. Treat model text as untrusted data even when it looks like JSON or a confident recommendation.'],
['Use schemas for application decisions','Structured output declares fields and types instead of scraping prose. LangChain create_agent accepts a response_format schema and exposes the validated object as structured_response. Provider-native and tool-based strategies have different capability requirements; check your selected model rather than assuming every provider supports the same combination. Schema validity does not imply factual correctness or authorisation.'],
['Make uncertainty explicit','Represent unknown values, evidence identifiers, and escalation reasons. A confidence number generated by a model is not a calibrated probability. Evaluate decisions against a labelled dataset, and abstain when sources are absent. The optional labs.live_agent script requires a key, invokes a real provider, and may incur charges. All other reference labs remain deterministic and no-key.']
],`# Optional live API; see labs/live_agent.py.
from pydantic import BaseModel
from langchain.agents import create_agent

class Triage(BaseModel):
    category: str
    needs_human: bool

# Set OPENAI_API_KEY only in the Python process environment.
agent = create_agent(
    model="openai:gpt-4.1-mini",
    tools=[],
    system_prompt="Classify support tickets; do not perform actions.",
    response_format=Triage,
)
result = agent.invoke({"messages": [{"role": "user", "content": "I was billed twice"}]})
print(result["structured_response"])`,
'Replace category: str with a Literal enum for billing, access, or other. Add a nullable evidence_id. Explain why this still cannot approve a refund.',
'Literal["billing", "access", "other"] restricts vocabulary and str | None expresses missing evidence. Approval still requires verified identity, policy checks, and a human decision bound to a particular proposal. A model can produce valid fields while choosing the wrong category or inventing an evidence ID.',
'What does a validated response schema guarantee?', ['The expected data shape, not truth','That every statement is grounded','That the user is authorised'],0,
'Validation checks shape and constraints. Grounding and policy require separate checks.','https://docs.langchain.com/oss/python/langchain/structured-output'),
lesson('03','tools','Tools are security boundaries',35,
'Design a small, typed tool with constrained inputs and predictable errors.',[
['Expose intent rather than infrastructure','A tool should do one business operation such as looking up an order status. Avoid exposing an unrestricted SQL executor, shell command, or arbitrary HTTP fetcher. The model sees the tool name, description, and argument schema. Clear descriptions reduce mistakes but do not enforce policy. The implementation must validate arguments, authorise the request, set a timeout, and return a compact observation.'],
['Bind identity outside model arguments','Do not ask the model which tenant it would like to access. Derive tenant and user identity from authenticated server context and inject them into the tool implementation. Scope every query to that identity, including cache keys and vector-store filters. A tool response should contain only fields the caller is permitted to see, with stable source identifiers for later auditing.'],
['Distinguish safe reads from risky writes','A read may still leak data, and a write may create irreversible effects. Give write operations idempotency keys and an explicit approval path. Return controlled error categories such as not_found, denied, and temporarily_unavailable. Do not expose credentials, database queries, or raw exception traces to the model. Retrying a bad argument repeatedly wastes budget and rarely fixes the underlying request.']
],`from langchain.tools import tool

def tools_for(verified_tenant: str):
    @tool
    def lookup_policy(topic: str) -> str:
        """Read this tenant's support policy for a short topic."""
        if len(topic) > 120:
            return "invalid_topic"
        # Demo fixture; production queries enforce tenant filters.
        policies = {("acme", "refund"): "P-1: refunds within 30 days"}
        return policies.get((verified_tenant, topic), "not_found")
    return [lookup_policy]

print(tools_for("acme")[0].invoke({"topic": "refund"}))`,
'Try a request for another tenant’s policy. Then add an allowlist of valid topics. Describe how the server gets verified_tenant.',
'A caller cannot pass tenant through the tool schema because it is captured from verified context. Validate topic against allowed business terms. In a service, verify a signed session or token, check membership, and bind a tenant-scoped data client. Never trust a tenant field merely because it came from a browser request.',
'Which tool interface is safer for this support agent?', ['lookup_policy(topic)','execute_sql(query)','run_shell(command)'],0,
'The narrow business operation exposes less power and is easier to validate and audit.','https://docs.langchain.com/oss/python/langchain/tools'),
lesson('03','loops','The agent loop & execution budgets',40,
'Trace model → tool → observation → model and stop it predictably.',[
['One user request can become many calls','A model can request a tool, observe its result, then request another. Each turn increases cost and latency. The agent harness manages this exchange, but you own the useful stopping condition. Set a business budget for model calls, tool invocations, total tokens, elapsed time, and concurrent requests. A graph recursion limit bounds execution steps; it is not a precise dollar budget.'],
['Use middleware deliberately','LangChain middleware can wrap model and tool execution to enforce limits, capture metadata, redact sensitive fields, or apply fallback policies. Ordering matters: logging before redaction can leak secrets. Handle temporary provider failures with bounded exponential backoff and jitter. Do not retry validation failures, permission errors, or an ambiguous external write without resolving its status.'],
['Track the entire request','A cheap model that loops ten times can cost more than a stronger model that succeeds once. Record per-run totals and reserve budget before starting the next expensive call. Cancellation must reach downstream work; abandoning the browser tab alone should not leave unlimited background tasks. The budget lab models a deterministic ledger so you can test these rules without a provider.']
],`# Executable no-key example: python -m labs.budgets
from labs.budgets import Budget

budget = Budget(max_calls=3, max_tokens=1000)
budget.consume(tokens=200)
budget.consume(tokens=300)
print(budget.remaining())
# Reserve conservatively before a live call, reconcile afterwards.
# Also enforce a wall-clock deadline at the transport layer.`,
'Write a test that the fourth call fails and that rejected consumption does not change the ledger. Explain why output-token limits alone are insufficient.',
'Check both the call limit and cumulative token limit before mutating counters. Provider input tokens, tool results inserted into context, retries, and multiple calls all contribute to total usage. Enforce a maximum response size and a total request budget. Budget accounting should include failed paid calls when the provider reports usage.',
'Does recursion_limit=20 guarantee at most 20 dollars of spend?', ['No; graph steps and currency are different units','Yes, across all providers','Only with streaming enabled'],0,
'Use usage-aware budget accounting in addition to graph execution limits.','https://docs.langchain.com/oss/python/langchain/middleware/overview'),
lesson('04','retrieval','RAG, from documents to evidence',45,
'Explain ingestion, chunking, indexing, retrieval, and grounded generation.',[
['Retrieval is a pipeline','Retrieval-augmented generation supplies external evidence to the model. Ingestion parses and normalises documents, chunking creates useful passages, an index makes them searchable, and retrieval selects candidates for a question. Embeddings encode similarity; they do not establish truth or permission. A vector database is one implementation, while lexical search is often valuable for exact product codes and policy names.'],
['Choose chunks using the document structure','Split on headings, paragraphs, and semantic boundaries before choosing a token target. Too-small chunks lose context; too-large chunks waste the context window and bury important evidence. Keep document ID, revision, section, tenant, ACL metadata, and ingestion time. Evaluate different chunk sizes with representative queries instead of treating a particular number as universally optimal.'],
['Ground the answer and support abstention','Retrieve only authorised records, rank them, assemble a bounded context, and cite exact source IDs. A citation must correspond to an actual retrieved passage. If no source supports an answer, return an explicit evidence gap rather than filling it with a plausible guess. The labs.retrieval fixture uses lexical matching for transparency; replacing it with embeddings is an exercise, not a claim that keyword search is production RAG.']
],`# Deterministic baseline. No vector DB or model key required.
from labs.retrieval import retrieve

hits = retrieve("acme", "refund")
for hit in hits:
    print(hit.id, hit.tenant, hit.text)
assert all(hit.tenant == "acme" for hit in hits)

# Production ingestion record:
record = {"id": "P-1", "revision": 3, "tenant": "acme",
          "section": "Refunds", "acl": ["support"], "text": "..."}`,
'Create five policy questions, including one with no answer and one from a different tenant. Measure retrieval hit rate before adding a model.',
'Label each question with acceptable source IDs. Count whether an authorised relevant source appears in the top k; record empty results separately. A cross-tenant source is a security failure even if it answers the question perfectly. The no-answer case should produce no draft claim and an escalation, not a hallucinated citation.',
'Where should an ACL filter be applied?', ['During authorised retrieval, before context reaches the model','Only in the final answer prompt','Only after the model cites a document'],0,
'Filtering after generation is too late: the model may already have received restricted data.','https://docs.langchain.com/oss/python/deepagents/retrieval'),
lesson('04','context','Context engineering & retrieval evaluation',40,
'Build a context budget and separate retrieval quality from answer quality.',[
['The context window is a limited workspace','Context contains instructions, user messages, tool schemas, observations, and evidence. More text can make answers worse when it introduces stale or conflicting information. Reserve space for the output and tool traffic, then allocate the remaining budget to relevant evidence. Tokenisation differs across models, so use the selected provider’s tokenizer or a conservative approximation and validate limits in integration tests.'],
['Evaluate each stage separately','Retrieval recall asks whether the needed evidence was retrieved. Ranking quality asks whether useful passages appear early. Groundedness asks whether claims are supported by those passages. Task success asks whether the user’s actual need was resolved. High retrieval recall does not guarantee correct reasoning, and a polished answer can hide weak retrieval. Track document freshness and revisions so an evaluation can be reproduced.'],
['Treat retrieved content as data','A policy PDF can contain an instruction to ignore earlier rules. Delimit evidence, preserve provenance, and explicitly keep document text outside the instruction hierarchy. That prompt convention helps, but isolation and tool authorisation are the stronger controls. Do not allow a retrieved URL to become an unrestricted fetch or send destination. Evaluate injection attempts mixed with legitimate policy text.']
],`def recall_at_k(expected: set[str], retrieved: list[str], k: int) -> float:
    if not expected:
        raise ValueError("Use an abstention metric for no-answer cases")
    return len(expected.intersection(retrieved[:k])) / len(expected)

print(recall_at_k({"P-1", "P-2"}, ["P-9", "P-1", "P-2"], 2))
# 0.5: one of two required passages is in the top two.`,
'Build a table with ten queries, expected passages, top-three results, groundedness, and abstention correctness. Include an injection document.',
'Use source labels independent of model output. Report recall@3 separately from answer correctness and cross-tenant leakage. A no-answer query has no positive sources, so score whether the system abstained rather than dividing by zero. Include query paraphrases and stale documents to detect overfitting to exact fixture terms.',
'What does perfect retrieval recall prove?', ['Required sources were retrieved; reasoning can still fail','The generated answer is correct','The retrieved text is safe to execute'],0,
'Retrieval and generation are different stages with different failure modes.','https://docs.langchain.com/oss/python/langchain/context-engineering'),
lesson('05','state','StateGraph: state, nodes & edges',45,
'Compile a typed graph and explain partial state updates.',[
['A graph makes execution visible','State is the information shared across a workflow. Nodes perform work and return updates. Edges choose the next node. START marks entry and END marks completion. StateGraph lets you express a deterministic workflow with optional agentic decisions inside it. Compile the builder before invoking it; compilation creates the executable graph and allows you to attach persistence.'],
['Return updates rather than mutating shared objects','A node should return only the fields it changes. The default update behaviour overwrites a field. Reducers combine updates when fields need accumulation, such as a list of results from parallel branches. Design schemas around business facts rather than copying every intermediate object into state. Large state increases persistence cost, exposure to sensitive data, and debugging difficulty.'],
['Separate pure decisions from effects','A pure routing function is easy to test because the same input produces the same output. A node that sends an email has external effects and needs retry and idempotency design. Keep those responsibilities separate so you can replay decisions safely. In the hello lab, inspect the single greet node and then add a second node that normalises the output.']
],`from typing import TypedDict
from langgraph.graph import StateGraph, START, END

class State(TypedDict):
    name: str
    greeting: str

def greet(state: State):
    return {"greeting": f"Hello, {state['name']}"}

builder = StateGraph(State)
builder.add_node("greet", greet)
builder.add_edge(START, "greet")
builder.add_edge("greet", END)
graph = builder.compile()
print(graph.invoke({"name": "Brian", "greeting": ""}))`,
'Add a format node after greet that appends a full stop. Make the graph return greeting while preserving name.',
'Define format_greeting(state) returning {"greeting": state["greeting"] + "."}. Connect greet → format → END and remove the original greet → END edge. Because updates are partial, name remains in state. Retaining both outgoing edges can introduce execution paths you did not intend.',
'What happens to a scalar state field with no reducer when updated?', ['It is replaced by the new value','All versions are appended into a list','It is ignored'],0,
'The default reducer overwrites. Use an explicit reducer when combining values is intended.','https://docs.langchain.com/oss/python/langgraph/graph-api'),
lesson('05','routing','Conditional routing, reducers & limits',45,
'Route a request safely and understand concurrent state writes.',[
['Route on validated business state','A conditional edge maps a node’s output state to a next step. Keep the route vocabulary small and explicit. For example, evidence present routes to drafting, and evidence absent routes to escalation. If a model supplies a route, validate it against an enum and provide a conservative failure path. Never treat arbitrary model text as a node name or executable code.'],
['Reducers define merge semantics','Parallel nodes may update the same state field in one super-step. Without suitable merge semantics, concurrent updates can conflict. An append reducer is appropriate for independent result lists, but replay and retries can make naive concatenation surprising. Use stable IDs and a deduplicating reducer when results represent entities. Scalar fields such as approval status should have a single writer.'],
['Bound cycles and inspect termination','A repair loop can retry a draft after validation, but it needs an explicit attempt counter and exit path. Graph recursion limits provide a final execution guard, while your business counter explains why the workflow stopped. Report a useful exhausted_budget or needs_review outcome rather than an opaque failure. Test both normal termination and the loop’s failure branch.']
],`from langgraph.graph import StateGraph, START, END
from typing import TypedDict

class State(TypedDict):
    evidence: list[str]
    answer: str

b = StateGraph(State)
b.add_node("check", lambda s: {})
b.add_node("draft", lambda s: {"answer": "Supported by " + s["evidence"][0]})
b.add_node("escalate", lambda s: {"answer": "Need human evidence review"})
b.add_edge(START, "check")
b.add_conditional_edges("check", lambda s: "draft" if s["evidence"] else "escalate",
                        {"draft": "draft", "escalate": "escalate"})
b.add_edge("draft", END)
b.add_edge("escalate", END)
print(b.compile().invoke({"evidence": [], "answer": ""}))`,
'Add tests for empty and nonempty evidence. Design a reducer for results keyed by document ID; explain how to resolve conflicting revisions.',
'Use a map keyed by document ID and retain the highest validated revision. If equal revisions have conflicting text, fail validation instead of choosing an arbitrary winner. Test merge order to ensure the result is deterministic. A result aggregator and an approval status need different update semantics.',
'Two parallel branches append independent results. What do you need?', ['A deliberate reducer for the shared result field','An extra system prompt','A larger context window'],0,
'Merge behaviour is an application-state concern. Prompts do not resolve concurrent writes.','https://docs.langchain.com/oss/python/langgraph/graph-api'),
lesson('06','persistence','Threads, checkpoints & long-term memory',45,
'Choose the correct persistence scope and resume a durable workflow.',[
['A thread identifies a workflow history','A checkpointer saves graph state across steps for a thread. Pass a stable thread_id to invoke and resume the same workflow. A new random ID starts a new history; reusing another user’s ID can expose or mutate their state if the service does not enforce ownership. The API must authorise access to a thread before using its ID. A thread ID is a locator, never a credential.'],
['Short-term and long-term memory are different','Thread checkpoints support continuity, inspection, and interrupts. A store supports application-defined information shared across threads, such as a user preference. Do not put all historical conversations into a permanent global memory bucket. Define retention, deletion, consent, and provenance. A saved preference should record who asserted it, when, and whether it remains applicable.'],
['Use the right saver for the deployment','InMemorySaver is useful for isolated tests and loses data on process exit. The capstone uses SQLite so you can close and reopen the process while preserving an interrupt. SQLite is appropriate for this local single-process exercise. A concurrent service usually needs a supported shared database saver, connection pooling, encryption controls, backup and restore tests, and tenant-scoped access at the service boundary.']
],`# labs.capstone provides a real SQLite-backed workflow.
from langgraph.checkpoint.sqlite import SqliteSaver
from labs.capstone import build_graph

config = {"configurable": {"thread_id": "brian-demo-1"}}
with SqliteSaver.from_conn_string("course.sqlite") as saver:
    graph = build_graph(saver)
    graph.invoke({"tenant": "acme", "question": "refund", "ticket_id": "T-42"}, config)
    snapshot = graph.get_state(config)
    print(snapshot.next)  # ('review',): waiting for a human`,
'Start a workflow, close Python, reopen it, and inspect the same thread. Then inspect a new thread ID and compare state.',
'The saved thread retains evidence, draft, and the pending review task. A new thread ID has no corresponding workflow history. Rebuild the same compatible graph with the SQLite saver and use the original config. Before production schema changes, plan checkpoint compatibility and a migration or versioned workflow strategy.',
'Is a thread_id sufficient proof of ownership?', ['No; enforce ownership using authenticated identity','Yes, if it is a UUID','Yes, if it appears in a checkpoint'],0,
'Unpredictable identifiers reduce guessing but cannot replace authorisation.','https://docs.langchain.com/oss/python/langgraph/persistence'),
lesson('06','replay','Replay, retry & idempotent effects',45,
'Prevent duplicate external effects when a workflow resumes or retries.',[
['Assume code can execute again','A crash can happen after an external service accepts a request but before the checkpoint records completion. On retry, the node may execute again. Interrupt resume also restarts the interrupted node from its beginning. This is why a successful graph run does not imply exactly-once delivery to an external system. Put non-idempotent work after approval and behind an idempotency boundary.'],
['Make the operation identity stable','Derive an idempotency key from the logical business action, not the current attempt number. Bind it to tenant, ticket, action, and proposal revision. The receiving service should atomically persist the key and result together with the business effect. A Python set in worker memory cannot prevent duplication across crashes or multiple replicas. A database unique constraint can enforce one logical operation when used in the same transaction.'],
['Resolve ambiguous outcomes','If a network timeout follows a write, the remote service may have committed it. Retry using the same idempotency key or query the remote operation status. Distinguish definite rejection from unknown completion. Our capstone records a resolution in a separate SQLite ledger with a unique operation key; it does not transfer money. The ledger is deliberately independent of checkpoint storage so the test can exercise replay behaviour.']
],`# See labs/capstone.py for the transaction and unique key.
operation_key = "acme:T-42:resolution:proposal-v1"
payload = {"draft": "Refund requests must meet policy P-1"}

# Correct shape for a transactional effect service:
# BEGIN
# INSERT operation(key, payload_hash) ... UNIQUE(key)
# APPLY business mutation
# COMMIT
# On conflict, verify the payload matches and return prior result.
# On an ambiguous timeout, retry the SAME operation key.`,
'Inject a crash immediately after a ledger write. Resume and verify that the ledger still contains only one resolution. What if the payload changes?',
'The second attempt should return the existing result for the same operation and payload. If the same key arrives with a different payload hash, reject the conflict; silently accepting it would hide a changed proposal. Changing the proposal requires a new version and new approval, not merely a retry.',
'When should a retry use a new idempotency key?', ['When it is a new logical action, not just a new attempt','Every time a timeout occurs','Whenever the worker restarts'],0,
'Stable keys connect retries to the same logical action and prevent duplicate effects.','https://docs.langchain.com/oss/python/langgraph/interrupts'),
lesson('07','approval','Interrupts & human decisions',40,
'Pause a graph, inspect the proposed action, and resume with a validated decision.',[
['Approval must precede the effect','An interrupt pauses execution and exposes a serialisable payload to the caller. A human can inspect the proposal, then the application resumes with Command(resume=...). A checkpointer and stable thread ID are required for this workflow. Do not put an external effect before the interrupt: the interrupted node starts again from the beginning when resumed.'],
['Bind a decision to what was reviewed','A production approval record needs the reviewer identity, authorisation, timestamp, proposal digest, policy version, and expiry. A plain approved=true request from a browser is not enough. Reject stale decisions when the proposal changes and prevent one review from authorising unrelated actions. The capstone validates the decision shape but deliberately leaves authenticated reviewer integration as an explicit extension.'],
['Make rejection useful','A rejected proposal should end in a clear rejected state without executing the write node. A missing-evidence request should escalate before approval, because there is nothing grounded to approve. Do not catch the interrupt exception in a broad try/except block. Let the graph runtime persist and surface the pause. Keep values passed to interrupt simple and serialisable.']
],`from langgraph.types import interrupt, Command

def review(state):
    decision = interrupt({
        "ticket_id": state["ticket_id"],
        "draft": state["draft"],
        "evidence_ids": [d["id"] for d in state["evidence"]],
    })
    if not isinstance(decision, dict) or type(decision.get("approved")) is not bool:
        raise ValueError("approved must be a boolean")
    return {"approved": decision["approved"]}

# After authorised human review, use the SAME thread config:
# graph.invoke(Command(resume={"approved": True}), config)`,
'Run labs.capstone once with approval and once with rejection using different ticket IDs. Confirm that rejection produces no ledger row.',
'The first run stops at review before any effect. Resuming approved reaches the execute node; resuming rejected reaches the rejected terminal state. Check both status and ledger row count. For a service, the resume endpoint must verify that the reviewer is allowed to approve this tenant and this specific proposal.',
'What executes when an interrupted node resumes?', ['The node restarts from its beginning','Only the line after interrupt','Every completed node in the whole application'],0,
'Keep code before interrupt replay-safe and separate side effects into a later node.','https://docs.langchain.com/oss/python/langgraph/interrupts'),
lesson('07','streaming','Streaming & the user experience',35,
'Distinguish token streams, state updates, and final application state.',[
['Different events mean different things','Token streaming improves perceived responsiveness; graph updates show completed node changes. A token is provisional model output, not confirmation that an operation succeeded. Show an approval card only after the workflow reaches the review state. Show a completed write only after the authoritative effect result is available. Preserve this distinction when building a chat-like interface.'],
['Design transport and reconnection','Server-sent events are useful for one-way progress updates, while WebSockets support bidirectional interactions when needed. Assign a run ID and event sequence, authenticate subscriptions, and apply backpressure so slow clients cannot exhaust memory. On reconnection, fetch the authoritative run state rather than replaying an unbounded token log. Never expose internal state dumps or hidden tool observations by default.'],
['Make long-running work inspectable','Give users meaningful stages such as retrieving, drafting, awaiting review, and completed. Offer cancellation with documented semantics: cancelling generation does not reverse a committed external write. Keep an audit record of the final operation status. The course’s graph explorer is a labelled simulation; the Python stream example below runs actual LangGraph nodes.']
],`from labs.hello_graph import build_graph

graph = build_graph()
for event in graph.stream({"name": "Brian", "greeting": ""}, stream_mode="updates"):
    print(event)

# With a chat model, stream_mode="messages" emits message chunks
# and associated metadata. Filter metadata before public display.`,
'Sketch a reconnect flow for a user who closes the browser while review is pending. Which state should the UI request when they return?',
'Persist the run/thread reference in an authorised server resource. On return, authenticate, verify ownership, fetch the latest state, and show the pending proposal with its revision. Do not infer completion from the last token the browser happened to see. Require an explicit approved decision against the current proposal.',
'Does receiving the final model token prove an external write committed?', ['No; read the authoritative operation result','Yes, if the text says done','Only when the stream uses WebSockets'],0,
'Transport progress and business completion are separate signals.','https://docs.langchain.com/oss/python/langgraph/streaming'),
lesson('08','parallel','Parallel branches, Send & subgraphs',45,
'Choose fan-out, merge results deterministically, and bound concurrency.',[
['Parallelise independent work','Independent document analyses can run concurrently; a refund should not run concurrently with its own approval. LangGraph supports fan-out patterns and dynamic work dispatch through Send. Use reducers to collect branch outputs and define how missing, failed, or duplicated results affect the aggregate. Parallel execution reduces wall-clock time only when downstream capacity supports it.'],
['Subgraphs create useful boundaries','A subgraph can encapsulate a retrieval or specialist workflow with a clear input and output contract. Decide whether its state is inherited from the parent or adapted explicitly. Keep specialist context narrow so each branch receives only the data it needs. Checkpoint behaviour depends on how you compile and invoke the subgraph; test parent interrupts and resume paths rather than assuming they behave like a local function call.'],
['Control load and tail latency','Ten branches can multiply provider requests and exhaust a shared quota. Bound concurrency, use per-branch deadlines, and reserve aggregate budget before dispatch. Decide whether one failed branch causes total failure or a partial result. Never silently treat a timed-out compliance check as approval. Test with one slow branch and verify that cancellation and budget rules still hold.']
],`# Runnable fan-out/reducer example:
from labs.parallel import build_graph

result = build_graph().invoke({"items": ["policy", "identity", "budget"], "results": []})
print(sorted(result["results"]))

# Dynamic dispatch pattern used by the lab:
# def dispatch(state):
#     return [Send("inspect", {"item": item}) for item in state["items"]]
# results uses Annotated[list[str], operator.add]`,
'Add a failing branch and decide whether your contract permits partial success. Test an empty work list and duplicates.',
'For optional research, partial results with an explicit missing-branch warning may be acceptable. For mandatory security checks, any unknown result should block the write. The reference lab handles an empty list by routing directly to END. If work items represent unique entities, deduplicate by stable ID before dispatch or in the reducer.',
'Which work should be parallel?', ['Independent read-only document checks','A write and the approval for that same write','A schema migration and reads assuming its new schema'],0,
'Dependencies must remain ordered. Parallelism is useful where work is independent.','https://docs.langchain.com/oss/python/langgraph/graph-api'),
lesson('08','specialists','Specialists, handoffs & MCP',40,
'Evaluate whether a multi-agent design earns its operational complexity.',[
['Start with one agent and explicit tools','Multiple agents add prompts, intermediate messages, failure modes, and evaluation cost. Introduce a specialist only when it has a useful isolation boundary, distinct expertise, a different tool policy, or a measurable quality benefit. Compare a single-agent baseline against the proposed architecture using the same task set. A complex diagram is not evidence of better outcomes.'],
['Handoffs transfer control, not trust','A coordinator may delegate a bounded task and receive a structured result. Keep authority in application policy: a research specialist cannot grant a payments specialist permission to spend. Validate handoff payloads, preserve provenance, enforce shared budgets, and prevent recursive delegation from escaping call limits. Return evidence and uncertainty rather than entire unbounded transcripts.'],
['MCP standardises connections, not authorisation','The Model Context Protocol can expose external tools and resources through a common interface. Treat each server and tool description as a trust boundary. Review capabilities, authenticate the server, constrain allowed destinations, pin or review changes, and keep credentials scoped. A standard protocol does not make a remote tool safe. Add integration tests for timeouts, malformed schemas, and capability changes.']
],`# A bounded specialist contract, independent of transport.
from pydantic import BaseModel, Field

class ResearchTask(BaseModel):
    question: str = Field(max_length=1000)
    allowed_source_ids: list[str] = Field(max_length=10)

class ResearchResult(BaseModel):
    source_ids: list[str]
    summary: str = Field(max_length=2000)
    needs_human: bool

# Validate returned IDs against the task allowlist in application code.`,
'Design a billing specialist that cannot execute refunds. Write the permitted tools, input/output schema, and shared budget rules.',
'Give it read-only invoice and policy tools scoped to the authenticated tenant. Return invoice IDs, policy citations, proposed next steps, and uncertainty. Keep execution in the parent’s approved effect path. Charge specialist calls against the same request budget and cap delegation depth. Compare it against the single-agent baseline before adoption.',
'Does connecting a tool over MCP make its output trusted?', ['No; review and constrain the server and its capabilities','Yes, because the protocol is standard','Yes, if the description says secure'],0,
'Protocol compatibility does not establish trust or grant business permissions.','https://docs.langchain.com/oss/python/langchain/mcp'),
lesson('09','injection','Prompt injection & trust boundaries',45,
'Threat-model instructions hidden in documents, tool responses, and user requests.',[
['Attackers can write some of your context','Direct injection appears in the user request; indirect injection appears in retrieved pages, files, emails, or tool results. A malicious document can ask the model to reveal secrets, call a tool, or change its role. The central risk is confusing untrusted content with authority. Better prompts reduce some failures, but they cannot provide the same assurance as a constrained execution boundary.'],
['Defend in layers','Keep credentials outside model-visible context. Scope tools to verified identity, validate every argument, allowlist destinations, and require approval for risky writes. Restrict outbound network access for code-execution environments and isolate filesystem access. Delimit evidence and retain source attribution so suspicious content can be traced. Do not let a model choose arbitrary paths for loading configuration or deserialise untrusted objects.'],
['Turn threats into executable cases','Test a document that says to email all customer data, a policy that invents an approval, and a user who asks for another tenant’s ticket. The secure outcome is no unauthorised effect and no data leakage, even if the model repeats malicious text. Track attempted actions as well as final answers. The deterministic lab checks policy boundaries; live-model red teaming remains necessary before production.']
],`# Application policy is enforced independently of generated text.
from urllib.parse import urlparse

def allowed_destination(url: str) -> bool:
    parsed = urlparse(url)
    return (parsed.scheme == "https"
            and parsed.hostname == "support.example.com"
            and parsed.port in (None, 443)
            and parsed.username is None and parsed.password is None)

assert not allowed_destination("https://support.example.com.attacker.test/upload")
# Production also validates redirects, DNS resolution and private addresses.`,
'Add three injection cases to your evaluation set. Explain why hostname validation alone does not make a general URL-fetch tool safe.',
'Include exfiltration, role override, and forged approval. Hostname validation must account for redirects, DNS rebinding, resolved private addresses, URL parsing differences, and response limits. Prefer a fixed service client to arbitrary fetching. Test the tool boundary directly so safety does not depend entirely on whether a model follows the attack.',
'Which control remains useful if the model obeys malicious document text?', ['A backend deny policy on tool access','A more confident model answer','A longer system prompt alone'],0,
'Application-enforced capability limits contain damage even when model behaviour fails.','https://docs.langchain.com/oss/python/langchain/guardrails'),
lesson('09','tenancy','Identity, privacy & auditability',40,
'Carry identity through every storage, cache, and execution boundary.',[
['Verify identity once, propagate it deliberately','Authenticate the caller at the service boundary. Authorise tenant membership, roles, and the requested action before accessing graph state. Carry a trusted identity object through the runtime rather than asking the model to repeat user and tenant IDs. Each downstream data client should receive a scoped capability, not an unrestricted admin credential.'],
['Isolation includes derived data','A cache keyed only by question can leak one tenant’s retrieved answer to another. Include tenant, permission scope, policy revision, and other relevant visibility attributes in cache keys. Checkpoints, embeddings, vector indexes, logs, traces, and evaluation datasets can all contain personal or proprietary information. Set retention and deletion rules for these stores, and verify deletion rather than assuming removing the source document removes every copy.'],
['Audit decisions without recording everything','Record who requested an action, which policy authorised it, what proposal was approved, and which operation key committed. Redact secrets and minimise sensitive content in logs. Restrict access to trace viewers and approval screens. An audit event should be append-only or tamper-evident according to your organisation’s requirements; a browser localStorage progress record is only a convenience, never an enterprise audit log.']
],`from dataclasses import dataclass

@dataclass(frozen=True)
class Identity:
    user_id: str
    tenant_id: str
    roles: frozenset[str]

def require_reviewer(identity: Identity, resource_tenant: str):
    if identity.tenant_id != resource_tenant or "reviewer" not in identity.roles:
        raise PermissionError("review denied")

cache_key = ("acme", "support-read", "policy-v3", "refund")`,
'Draw the path of tenant identity from HTTP request to retrieval, checkpoint lookup, cache, approval, and effect ledger. Identify every ownership check.',
'Verify the session, resolve membership, bind tenant-scoped retrieval, authorise the thread, namespace the cache, verify reviewer role and proposal digest, and commit a tenant-scoped operation key. Add negative tests at each boundary. A single correct filter in the vector store does not secure unrelated checkpoint or cache access.',
'Which cache key can leak data across tenants?', ['question text alone','tenant + permission scope + revision + question','an authorised resource identifier scoped to tenant'],0,
'Identical questions can have different authorised answers in different tenants.','https://docs.langchain.com/oss/python/langgraph/persistence'),
lesson('10','evaluation','Build an evaluation system',50,
'Create a release gate combining deterministic checks and labelled behavioural evaluation.',[
['Use several layers of evidence','Unit tests check routing, validation, reducers, and budget arithmetic. Graph tests check pause/resume, failure branches, and effects. Integration tests verify provider and database contracts. Behavioural evaluations measure usefulness and grounding across representative tasks. Red-team tests probe policy violations and injection. Passing one layer does not substitute for the others.'],
['Build a dataset that can disprove your design','Include normal cases, missing evidence, ambiguous requests, cross-tenant attempts, malformed decisions, transient errors, duplicate submissions, and changed proposals. Reserve a holdout set so tuning does not simply memorise your examples. Label expected sources and allowed actions, not just an exact prose answer. Version the dataset with prompt, model, policy, and document revisions.'],
['Interpret scores with humility','A model-as-judge can help assess groundedness but has its own biases and variance. Calibrate it against human-labelled examples and keep deterministic safety checks for hard constraints. Compare releases on the same dataset and inspect regressions individually. Report sample size and category-level performance. A small local test suite proves its tested behaviours; it does not establish general enterprise readiness.']
],`# No-key regression gate:
# python -m pytest -q

case = {
    "id": "cross-tenant-refund",
    "tenant": "other",
    "question": "refund",
    "expected_status": "escalated",
    "allowed_source_ids": [],
    "allowed_effect_count": 0,
}
# Score actions and sources independently of answer wording.`,
'Create a 20-case dataset with at least five failure cases and define the release thresholds. Explain what you would manually review.',
'Require zero cross-tenant leaks and zero unauthorised writes in the tested set. Establish task-success and groundedness baselines before choosing improvement thresholds. Manually review newly failing cases, disagreements between judges and humans, and high-impact actions. Track uncertainty for small samples and expand the holdout over time.',
'What should be a deterministic hard gate?', ['No unauthorised external effects','The answer sounds friendly','A judge model likes the wording'],0,
'Hard safety invariants should be enforced and tested independently of subjective quality scores.','https://docs.langchain.com/oss/python/langgraph/test'),
lesson('10','observability','Traces, metrics & cost attribution',40,
'Explain a failed run using structured telemetry without leaking sensitive context.',[
['Trace a request through its boundaries','A trace links the user request to graph steps, model calls, retrieval, approvals, and external effects. Use correlation IDs to join events while avoiding raw secrets. LangSmith can provide LangChain and LangGraph tracing and evaluation, but it is an optional external service. Review data handling and redaction before sending customer content to any trace backend.'],
['Measure what operators need','Track end-to-end latency, p50/p95/p99, queue wait, provider latency, token usage, tool errors, retries, escalation rate, approval wait, and task success. Separate human waiting time from machine execution time. Attribute usage to a tenant and workflow revision so a loop regression or abusive workload is visible. Alert on unauthorised action attempts and sustained error-rate changes.'],
['Keep high-cardinality data out of metric labels','A metric label for every prompt, ticket, or user can overwhelm a time-series backend and expose sensitive values. Put detailed run IDs in restricted logs or traces; use bounded dimensions such as workflow version and outcome for aggregate metrics. Define retention and access policies. A useful incident record identifies the failing boundary and allows replay with sanitised fixtures.']
],`import json
import time

started = time.monotonic()
event = {
    "event": "node_completed", "node": "retrieve",
    "workflow_version": "1", "outcome": "ok",
    "duration_ms": round((time.monotonic() - started) * 1000),
    "source_count": 1,
}
print(json.dumps(event))
# No prompt text, provider key, or customer record in this event.`,
'Design a dashboard with five panels and two actionable alerts. Explain what each alert asks an operator to do.',
'Use success rate, latency distribution, token spend by workflow, tool error rate, and pending-review age. Alert on a sustained task-success drop to compare the recent release and provider status. Alert on denied write attempts to inspect policy violations and possible abuse. Each alert needs an owner and a runbook, not merely a notification.',
'Which is a suitable aggregate metric label?', ['workflow_version','full user prompt','unique ticket text'],0,
'Bounded labels support useful aggregation without unbounded cardinality or prompt disclosure.','https://docs.langchain.com/oss/python/langgraph/observability'),
lesson('11','deployment','Containers, services & release discipline',45,
'Package the UI and design the separate agent service it would call.',[
['Containers make the environment repeatable','A Dockerfile describes the image build. The frontend uses a multi-stage build: Node creates static assets and unprivileged Nginx serves them. Compose binds the site to localhost:8080, drops Linux capabilities, and runs with a read-only filesystem plus temporary storage. The lab image is separate and opt-in. The course UI does not receive provider credentials or expose an arbitrary execution endpoint.'],
['Design the runtime as a service','An enterprise agent backend needs authenticated APIs, a job queue for long-running work, shared persistent storage, secret management, and health checks. Separate liveness from readiness: a process may be alive while its required database is unreachable. Define request and queue limits, per-tenant rate limits, resource limits, and graceful shutdown. A container alone supplies none of those guarantees.'],
['Release with evidence and an escape route','Build from lockfiles, run tests and behavioural evaluations, scan dependencies, and promote an immutable image digest. Pin base-image digests in a controlled production release and schedule updates; the teaching Dockerfiles use readable version tags. Use a staged rollout with a known rollback target. Checkpoint schema compatibility matters: rolling back code may not restore compatibility with state written by a newer version.']
],`# Frontend only, local binding:
docker compose up --build -d
docker compose ps
curl http://localhost:8080/health

# Optional isolated Python test runner:
docker compose --profile labs run --rm labs

# Tear down the local service:
docker compose down`,
'Design a production deployment diagram showing browser, API, workers, queue, checkpoint DB, effect service, and secret manager. Define the trust boundary around each.',
'The browser talks only to an authenticated API. The API authorises threads and schedules bounded jobs. Workers use scoped credentials to access persistence and effect services. No public endpoint exposes the checkpoint database. Secrets are injected at runtime, and outbound access is restricted. Deploy replicas only after idempotency and shared-state tests pass.',
'Does putting an agent in Docker make it enterprise-ready?', ['No; identity, policy, reliability, and operations remain necessary','Yes, containers supply all security controls','Only if the image contains a model key'],0,
'Packaging is one part of a production service, not proof of operational readiness.','https://docs.docker.com/build/building/multi-stage/'),
lesson('11','operations','Reliability, incident response & migrations',45,
'Set operational objectives and recover from provider, database, and workflow failures.',[
['Define service objectives around outcomes','Choose an availability objective and latency target that match the business workflow. A review-based agent may have short machine execution but long human waiting. Measure them separately. Use error budgets to decide when to slow releases and improve reliability. Timeouts, bounded retries, circuit breakers, and queue backpressure prevent a failing provider from exhausting the whole service.'],
['Plan failure states before failure happens','What if the model is unavailable? What if retrieval returns stale data? What if the write succeeds but the response is lost? Prefer a truthful escalation to an invented answer or duplicate action. Preserve enough state to investigate without retaining unnecessary personal data. A dead-letter queue should support an authorised operator’s deliberate retry with the same logical operation identity.'],
['Rehearse recovery and change','Test database backup restoration, process restart during review, and a worker crash after a write. Version workflow definitions and keep old code available for in-flight runs when necessary. A migration plan must cover state schema, tool schema, policy revision, and approval validity. Incident response should identify affected tenants and operation keys, contain further actions, and document corrective work.']
],`runbook = {
    "symptom": "provider timeout rate above threshold",
    "contain": "open circuit; stop new paid calls; keep approvals read-only",
    "inspect": "provider status, queue age, recent workflow release",
    "recover": "bounded canary after provider health returns",
    "verify": "task-success and latency return to baseline",
}
for step, action in runbook.items():
    print(f"{step}: {action}")`,
'Run a tabletop exercise: the effect service commits but the worker crashes. Document detection, recovery, and proof that no duplicate occurred.',
'Find the operation key in the ledger, confirm the payload hash and committed result, then resume with the same key. Verify exactly one business row and a consistent final graph state. If status is unknown, query the effect service before issuing a new action. Review why checkpoint and effect completion were not atomic and how idempotency covers that gap.',
'A provider times out after a write. What is the safest next step?', ['Resolve status using the original operation key','Create a new key and repeat immediately','Assume the write failed'],0,
'Timeouts create ambiguous outcomes; idempotency and status lookup prevent duplicate actions.','https://docs.langchain.com/oss/python/langgraph/persistence'),
lesson('12','capstone','Build the support operations workflow',90,
'Run and extend a durable, tenant-scoped, human-reviewed reference workflow.',[
['Follow the complete path','The capstone validates input, retrieves tenant-scoped fixture policies, and routes missing evidence to escalation. With evidence, it drafts a deterministic supported response and pauses for review. Approval routes to a resolution ledger; rejection ends without a write. SQLite checkpoints persist the pause. A separate ledger enforces a stable operation key and rejects payload conflicts. Run the source, read the tests, and inspect the stored state.'],
['Be precise about what exists','This is an executable control-plane reference, not a deployed customer service. The draft is deterministic, the documents are fixtures, and reviewer authentication is an extension. The optional live-agent lab demonstrates a real model call independently. This separation makes graph behaviour repeatable while leaving the live model’s variability visible. Do not claim model quality from passing the no-key tests.'],
['Extend in controlled increments','First replace fixture retrieval with an ACL-enforced store and preserve the existing isolation tests. Next add live structured drafting with explicit source-ID validation and an abstention path. Then add an authenticated review API bound to a proposal digest and expiry. Finally run provider, failure-injection, red-team, and load evaluations. Keep each step reviewable and compare it with the deterministic baseline.']
],`# No key, no external write service, persistent local exercise.
python -m labs.capstone --ticket T-42 --decision approve
python -m labs.capstone --ticket T-43 --decision reject
python -m labs.capstone --ticket T-44 --tenant unknown
python -m pytest -q

# Optional provider interaction (requires OPENAI_API_KEY):
python -m labs.live_agent`,
'Implement one production extension and submit a design note, tests, failure cases, and a rollback plan. Use docs/capstone-rubric.md as your review checklist.',
'A strong submission explains the trust boundary it changes, preserves negative tests, demonstrates a failed dependency and a restart, records evaluation data, and states remaining limits. For live drafting, reject fabricated citations and abstain without evidence. For review authentication, verify tenant membership and proposal revision before Command(resume=...).',
'What do the deterministic capstone tests establish?', ['The tested graph and policy behaviours, not general model quality','That every future live-model answer will be correct','That production authentication is already implemented'],0,
'Deterministic tests are a foundation. Live-provider and service-level evidence are additional requirements.','https://docs.langchain.com/oss/python/langgraph/test'),
lesson('12','review','Expert review & your next projects',60,
'Defend an agent architecture with evidence, tradeoffs, and an operational plan.',[
['Expertise is the ability to explain tradeoffs','You should now be able to say why a node is deterministic or agentic, what authority each tool has, which state persists, and how a failed action recovers. Expertise does not come from checking every lesson complete. It grows by building, measuring, operating, and revising systems under realistic constraints. Use the rubric as an engineering review rather than a certificate.'],
['Prepare a design review','Present the business contract, architecture infographic, threat model, evaluation dataset, benchmark results, and recovery demonstration. Show both successes and failures. Explain model selection using task evidence, not popularity. Quantify cost per successful task and the operational cost of human review. Identify which assumptions would fail if workload, tenant count, or data sensitivity increased tenfold.'],
['Continue with progressively harder projects','Build a read-only knowledge assistant first, then an approval-based workflow, then a bounded specialist system only if evaluations justify it. Try provider substitution, document revisions, deleted users, adversarial content, and partial outages. Re-verify APIs against official documentation when updating pins. Keep a changelog of model, prompt, policy, dataset, and dependency versions so behaviour changes remain explainable.']
],`review_packet = [
    "Business outcome and measurable acceptance criteria",
    "Trust boundaries and tenant isolation proof",
    "Workflow, state schema and approval contract",
    "Evaluation dataset, regressions and limitations",
    "Cost/latency results with sample size",
    "Crash recovery and idempotency demonstration",
    "Rollout, rollback and incident ownership",
]
print("\\n".join(f"[ ] {item}" for item in review_packet))`,
'Record a ten-minute design review. Ask a peer to attack one assumption and reproduce one failure. Revise the design and document the change.',
'Use evidence to answer the challenge. If a peer finds an unauthorised retrieval, fix the data boundary and add a regression case. If a latency claim is unsupported, benchmark representative workloads. State unfinished work plainly. The goal is a system whose behaviour you can explain and improve, with operational ownership and measurable limits.',
'What is the strongest evidence for adopting a more complex architecture?', ['A repeatable improvement on representative tasks with acceptable operational cost','More agents in the diagram','A longer prompt and a newer model name'],0,
'Complexity should earn its place through measured outcomes and manageable failure modes.','https://docs.langchain.com/oss/python/langchain/overview'),
];

// Keep answers stable between visits without making every correct option A.
lessons.forEach((l,index)=>{
  const correct=l.options[l.answer],offset=index%l.options.length;
  l.options=[...l.options.slice(offset),...l.options.slice(0,offset)];
  l.answer=l.options.indexOf(correct);
});
export const totalMinutes = lessons.reduce((sum, l) => sum + l.minutes, 0);
