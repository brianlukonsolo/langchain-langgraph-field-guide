"""Run: python -m labs.hello_graph"""
from typing import TypedDict
from langgraph.graph import StateGraph, START, END


class State(TypedDict):
    name: str
    greeting: str


def build_graph():
    def greet(state: State):
        return {"greeting": f"Hello, {state['name']}. Your first graph is running."}

    builder = StateGraph(State)
    builder.add_node("greet", greet)
    builder.add_edge(START, "greet")
    builder.add_edge("greet", END)
    return builder.compile()


if __name__ == "__main__":
    print(build_graph().invoke({"name": "Brian", "greeting": ""}))
