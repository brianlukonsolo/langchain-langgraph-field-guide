"""Durable local reference: retrieve → draft → review → idempotent resolution.

This CLI trusts the local operator's tenant selection. A production HTTP service
MUST authenticate callers and reviewers and authorise thread ownership separately.
No payment, email, or external business action is performed by this lab.
"""
import argparse
import hashlib
import json
import sqlite3
from pathlib import Path
from typing import TypedDict
from pydantic import BaseModel, ConfigDict, Field, StrictBool
from langgraph.graph import StateGraph, START, END
from langgraph.types import Command, interrupt
from langgraph.checkpoint.sqlite import SqliteSaver
from labs.retrieval import retrieve


class Ticket(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    tenant: str = Field(min_length=1, max_length=64, pattern=r"^[a-zA-Z0-9_-]+$")
    ticket_id: str = Field(min_length=1, max_length=64, pattern=r"^[a-zA-Z0-9_-]+$")
    question: str = Field(min_length=1, max_length=2000)


class Decision(BaseModel):
    model_config = ConfigDict(extra="forbid")
    approved: StrictBool


class State(TypedDict, total=False):
    tenant: str
    ticket_id: str
    question: str
    evidence: list[dict]
    draft: str
    approved: bool
    status: str
    operation_key: str


def record_resolution(path: str | Path, key: str, payload: dict) -> bool:
    """Atomically record one local effect. Return True only for a new insert.

    The row IS the business effect in this teaching lab. For a remote payment or
    email, deduplication must be provided atomically by that receiving service.
    """
    encoded = json.dumps(payload, sort_keys=True, separators=(",", ":"))
    digest = hashlib.sha256(encoded.encode()).hexdigest()
    with sqlite3.connect(path, timeout=10) as db:
        db.execute("CREATE TABLE IF NOT EXISTS resolutions (operation_key TEXT PRIMARY KEY, payload_hash TEXT NOT NULL, payload TEXT NOT NULL)")
        db.execute("BEGIN IMMEDIATE")
        existing = db.execute("SELECT payload_hash FROM resolutions WHERE operation_key = ?", (key,)).fetchone()
        if existing:
            if existing[0] != digest:
                raise ValueError("idempotency key reused with changed payload; require a new proposal and approval")
            return False
        db.execute("INSERT INTO resolutions VALUES (?, ?, ?)", (key, digest, encoded))
    return True


def effect_count(path: str | Path) -> int:
    if not Path(path).exists():
        return 0
    with sqlite3.connect(path) as db:
        table = db.execute("SELECT name FROM sqlite_master WHERE type='table' AND name='resolutions'").fetchone()
        return db.execute("SELECT count(*) FROM resolutions").fetchone()[0] if table else 0


def build_graph(checkpointer, ledger_path: str | Path = "resolutions.sqlite", after_effect=None):
    def validate(state: State):
        ticket = Ticket.model_validate({k: state[k] for k in ("tenant", "ticket_id", "question")})
        return {**ticket.model_dump(), "status": "validated", "approved": False}

    def search(state: State):
        docs = retrieve(state["tenant"], state["question"])
        return {"evidence": [doc.__dict__ for doc in docs], "status": "retrieved"}

    def escalate(state: State):
        return {"status": "escalated", "draft": "No authorised supporting evidence; human assistance required."}

    def draft(state: State):
        doc = state["evidence"][0]
        return {"draft": f"Policy {doc['id']}: {doc['text']}", "status": "awaiting_review"}

    def review(state: State):
        raw = interrupt({"ticket_id": state["ticket_id"], "draft": state["draft"],
                         "evidence_ids": [doc["id"] for doc in state["evidence"]]})
        decision = Decision.model_validate(raw)
        return {"approved": decision.approved, "status": "approved" if decision.approved else "rejected"}

    def execute(state: State):
        if state.get("approved") is not True:
            raise PermissionError("review required before effect")
        key = f"{state['tenant']}:{state['ticket_id']}:resolution:proposal-v1"
        record_resolution(ledger_path, key, {"draft": state["draft"], "evidence": state["evidence"]})
        if after_effect:
            after_effect()  # Failure-injection hook used by the recovery test.
        return {"operation_key": key, "status": "completed"}

    b = StateGraph(State)
    for name, node in [("validate", validate), ("retrieve", search), ("escalate", escalate),
                       ("draft", draft), ("review", review), ("execute", execute)]:
        b.add_node(name, node)
    b.add_edge(START, "validate")
    b.add_edge("validate", "retrieve")
    b.add_conditional_edges("retrieve", lambda s: "draft" if s["evidence"] else "escalate",
                            {"draft": "draft", "escalate": "escalate"})
    b.add_edge("escalate", END)
    b.add_edge("draft", "review")
    b.add_conditional_edges("review", lambda s: "execute" if s["approved"] else "end",
                            {"execute": "execute", "end": END})
    b.add_edge("execute", END)
    return b.compile(checkpointer=checkpointer)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--ticket", default="T-42")
    parser.add_argument("--tenant", default="acme")
    parser.add_argument("--question", default="refund")
    parser.add_argument("--decision", choices=["approve", "reject", "pause"], default="approve")
    parser.add_argument("--db", default="course.sqlite")
    parser.add_argument("--ledger", default="resolutions.sqlite")
    args = parser.parse_args()
    ticket = Ticket(tenant=args.tenant, ticket_id=args.ticket, question=args.question)
    config = {"configurable": {"thread_id": f"{ticket.tenant}:{ticket.ticket_id}"}}
    with SqliteSaver.from_conn_string(args.db) as saver:
        graph = build_graph(saver, args.ledger)
        snapshot = graph.get_state(config)
        if not snapshot.values:
            graph.invoke(ticket.model_dump(), config)
            snapshot = graph.get_state(config)
        if snapshot.next and args.decision != "pause":
            graph.invoke(Command(resume={"approved": args.decision == "approve"}), config)
        final = graph.get_state(config)
        print(json.dumps({"status": final.values.get("status"), "pending": list(final.next),
                          "draft": final.values.get("draft"), "total_ledger_rows": effect_count(args.ledger)}, indent=2))


if __name__ == "__main__":
    main()
