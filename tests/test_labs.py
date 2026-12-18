import sqlite3
import pytest
from pydantic import ValidationError
from langgraph.checkpoint.memory import InMemorySaver
from langgraph.checkpoint.sqlite import SqliteSaver
from langgraph.types import Command
from labs.hello_graph import build_graph as hello
from labs.parallel import build_graph as parallel
from labs.budgets import Budget
from labs.retrieval import retrieve
from labs.capstone import build_graph, effect_count, record_resolution, Ticket


def config(thread="test-1"):
    return {"configurable": {"thread_id": thread}}


def ticket(tenant="acme", question="refund", ticket_id="T-1"):
    return {"tenant": tenant, "question": question, "ticket_id": ticket_id}


def test_first_graph_preserves_input():
    result = hello().invoke({"name": "Brian", "greeting": ""})
    assert result["name"] == "Brian"
    assert "Brian" in result["greeting"]


@pytest.mark.parametrize("tenant,expected", [("acme", "P-1"), ("north", "P-9")])
def test_retrieval_filters_tenant_before_ranking(tenant, expected):
    results = retrieve(tenant, "refund")
    assert [d.id for d in results] == [expected]
    assert all(d.tenant == tenant for d in results)


def test_unknown_tenant_and_missing_evidence():
    assert retrieve("unknown", "refund") == []
    assert retrieve("acme", "spaceships") == []


def test_budget_does_not_mutate_on_failure():
    budget = Budget(max_calls=2, max_tokens=10)
    budget.consume(4)
    with pytest.raises(RuntimeError):
        budget.consume(7)
    assert budget.remaining() == {"calls": 1, "tokens": 6}
    budget.consume(6)
    with pytest.raises(RuntimeError):
        budget.consume(0)
    assert budget.calls == 2


@pytest.mark.parametrize("tokens", [-1, True, 1.5])
def test_budget_rejects_invalid_tokens(tokens):
    with pytest.raises(ValueError):
        Budget().consume(tokens)


def test_parallel_reducer_and_empty_work():
    result = parallel().invoke({"items": ["a", "b", "c"], "results": []})
    assert sorted(result["results"]) == ["checked:a", "checked:b", "checked:c"]
    assert parallel().invoke({"items": [], "results": []})["results"] == []


def test_pause_has_no_effect_then_approval_executes(tmp_path):
    ledger = tmp_path / "effects.sqlite"
    graph = build_graph(InMemorySaver(), ledger)
    result = graph.invoke(ticket(), config())
    assert result["__interrupt__"]
    assert graph.get_state(config()).next == ("review",)
    assert effect_count(ledger) == 0
    result = graph.invoke(Command(resume={"approved": True}), config())
    assert result["status"] == "completed"
    assert effect_count(ledger) == 1
    # Invoking a completed thread with no new input does not create a new action.
    graph.invoke(None, config())
    assert effect_count(ledger) == 1


def test_rejection_never_writes(tmp_path):
    ledger = tmp_path / "effects.sqlite"
    graph = build_graph(InMemorySaver(), ledger)
    graph.invoke(ticket(), config())
    result = graph.invoke(Command(resume={"approved": False}), config())
    assert result["status"] == "rejected"
    assert effect_count(ledger) == 0


@pytest.mark.parametrize("input_ticket", [ticket("unknown"), ticket(question="spaceships")])
def test_missing_evidence_escalates_without_review_or_effect(tmp_path, input_ticket):
    ledger = tmp_path / "effects.sqlite"
    graph = build_graph(InMemorySaver(), ledger)
    result = graph.invoke(input_ticket, config())
    assert result["status"] == "escalated"
    assert graph.get_state(config()).next == ()
    assert effect_count(ledger) == 0


@pytest.mark.parametrize("raw", [{"approved": "yes"}, {"approved": 1}, {}, {"approved": True, "admin": True}])
def test_malformed_approval_cannot_execute(tmp_path, raw):
    ledger = tmp_path / "effects.sqlite"
    graph = build_graph(InMemorySaver(), ledger)
    graph.invoke(ticket(), config())
    if raw == {}:
        # An empty payload is currently a no-resume signal in LangGraph.
        graph.invoke(Command(resume=raw), config())
        assert graph.get_state(config()).next == ("review",)
    else:
        with pytest.raises(ValidationError):
            graph.invoke(Command(resume=raw), config())
    assert effect_count(ledger) == 0


def test_restart_rebuilds_graph_and_resumes_sqlite_checkpoint(tmp_path):
    checkpoint, ledger = tmp_path / "state.sqlite", tmp_path / "effects.sqlite"
    with SqliteSaver.from_conn_string(str(checkpoint)) as saver:
        build_graph(saver, ledger).invoke(ticket(), config())
    with SqliteSaver.from_conn_string(str(checkpoint)) as saver:
        restored = build_graph(saver, ledger)
        assert restored.get_state(config()).next == ("review",)
        assert not restored.get_state(config("different-thread")).values
        assert restored.invoke(Command(resume={"approved": True}), config())["status"] == "completed"
    assert effect_count(ledger) == 1


def test_crash_after_effect_then_resume_is_idempotent(tmp_path):
    checkpoint, ledger = tmp_path / "state.sqlite", tmp_path / "effects.sqlite"
    def crash():
        raise RuntimeError("worker crashed after effect committed")
    with SqliteSaver.from_conn_string(str(checkpoint)) as saver:
        graph = build_graph(saver, ledger, after_effect=crash)
        graph.invoke(ticket(), config())
        with pytest.raises(RuntimeError, match="worker crashed"):
            graph.invoke(Command(resume={"approved": True}), config())
    assert effect_count(ledger) == 1
    with SqliteSaver.from_conn_string(str(checkpoint)) as saver:
        result = build_graph(saver, ledger).invoke(None, config())
        assert result["status"] == "completed"
    assert effect_count(ledger) == 1


def test_changed_payload_cannot_reuse_operation_key(tmp_path):
    ledger = tmp_path / "effects.sqlite"
    assert record_resolution(ledger, "stable-key", {"draft": "first"})
    assert not record_resolution(ledger, "stable-key", {"draft": "first"})
    with pytest.raises(ValueError, match="changed payload"):
        record_resolution(ledger, "stable-key", {"draft": "changed"})
    assert effect_count(ledger) == 1


@pytest.mark.parametrize("changes", [{"question": ""}, {"question": " "}, {"question": "x" * 2001}, {"tenant": "../north"}])
def test_invalid_input_rejected(changes):
    with pytest.raises(ValidationError):
        Ticket.model_validate({**ticket(), **changes})


def test_live_agent_compiles_without_making_provider_call():
    from langchain_core.language_models.fake_chat_models import FakeListChatModel
    from labs.live_agent import build_agent
    # Compilation exercises current imports and harness API; not provider quality.
    assert build_agent(model=FakeListChatModel(responses=["demo"])) is not None
