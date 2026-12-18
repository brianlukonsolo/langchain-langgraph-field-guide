"""Dynamic fan-out with Send, an explicit reducer, and an empty-work path."""
import operator
from typing import Annotated, TypedDict
from langgraph.graph import StateGraph, START, END
from langgraph.types import Send


class State(TypedDict):
    items: list[str]
    results: Annotated[list[str], operator.add]


class Work(TypedDict):
    item: str


def build_graph():
    def dispatch(state: State):
        return [Send("inspect", {"item": item}) for item in state["items"]] or END

    def inspect(state: Work):
        return {"results": [f"checked:{state['item']}"]}

    builder = StateGraph(State)
    builder.add_node("inspect", inspect)
    builder.add_conditional_edges(START, dispatch, ["inspect", END])
    builder.add_edge("inspect", END)
    return builder.compile()


if __name__ == "__main__":
    print(build_graph().invoke({"items": ["policy", "identity", "budget"], "results": []}))
