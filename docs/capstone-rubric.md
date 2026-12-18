# Capstone design review

Use this as an engineering review, not a certificate. Each item needs a design explanation and observable evidence. The local reference deliberately leaves service authentication, shared production infrastructure, and live drafting as extensions.

## 1. Business contract

- Define permitted reads and writes, measurable task success, abstention, escalation, and human ownership.
- Explain why each step is deterministic or model-driven.
- State who uses the system and what harm a wrong action could cause.

## 2. Identity and data boundaries

- Authenticate API callers and verify tenant membership.
- Derive tenant context on the server; never grant access based only on a model argument.
- Authorise checkpoint/thread reads and resumes, retrieval, cache reads, and effect-ledger access.
- Show negative tests for a valid user requesting another tenant's data.
- Specify retention, deletion, backup, encryption, and access controls for all derived stores.

## 3. Retrieval and drafting

- Replace fixtures with an ACL-enforced index and versioned source IDs.
- Label a holdout dataset containing paraphrases, missing evidence, conflicting revisions, and injection.
- Measure retrieval recall, supported citations, abstention, and task success separately.
- Validate structured model output and source membership against the actual per-run evidence.
- Bound calls, tokens, response size, runtime, concurrency, and total cost.

## 4. Approval protocol

- Present the exact proposed action with its evidence and revision.
- Authenticate an authorised reviewer; bind the decision to a proposal digest and policy version.
- Reject malformed, stale, expired, or replayed decisions.
- Test approve, reject, expiry, modified proposal, unauthorised reviewer, and concurrent decisions.
- Demonstrate that no business effect can happen before approval.

## 5. Durability and effects

- Persist state in a supported backend appropriate to concurrency requirements.
- Reopen an interrupted run after process exit and resume the same thread.
- Use stable logical operation keys and transactional deduplication at the effect service.
- Inject failure immediately after an effect commits, then prove that recovery produces one effect.
- Reject conflicting payloads that reuse an operation key.
- Document checkpoint compatibility and in-flight workflow migration.

## 6. Evaluation evidence

- Preserve a deterministic regression suite and versioned behavioural evaluation dataset.
- Include live-provider contract tests with controlled budgets and secret management.
- Calibrate subjective judges against human labels.
- Report sample size, per-category regressions, cost per successful task, latency distribution, and limits.
- Provide a red-team report with unauthorised tool calls and data exfiltration attempts.

## 7. Operations

- Separate API, workers, queue, checkpoint storage, and effect service in the deployment design.
- Add readiness/liveness, graceful shutdown, per-tenant quotas, and bounded queues.
- Keep traces useful while redacting sensitive data and bounding metric cardinality.
- Define SLOs, alert ownership, provider-outage behaviour, rollback, and a recovery runbook.
- Run a backup restore, restart drill, dependency outage, and representative load test.

## Review deliverables

1. Design note explaining the business contract and architecture tradeoffs.
2. Threat model naming identities, assets, trust boundaries, and abuse cases.
3. Reproducible demo commands and versioned dependencies.
4. Test and evaluation report containing both successful and failing cases.
5. Recovery demonstration with operation keys and effect counts.
6. Explicit remaining limitations and a staged rollout/rollback plan.

See [sources.md](sources.md) for the official framework, security, and operations references behind the course.
