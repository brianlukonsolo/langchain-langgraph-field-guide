"""A deterministic ledger; live providers require reservation/reconciliation too."""
from dataclasses import dataclass


@dataclass
class Budget:
    max_calls: int = 3
    max_tokens: int = 1000
    calls: int = 0
    tokens: int = 0

    def __post_init__(self):
        if self.max_calls < 0 or self.max_tokens < 0:
            raise ValueError("budget limits must be nonnegative")

    def consume(self, tokens: int):
        if type(tokens) is not int or tokens < 0:
            raise ValueError("tokens must be a nonnegative integer")
        if self.calls + 1 > self.max_calls or self.tokens + tokens > self.max_tokens:
            raise RuntimeError("request budget exhausted")
        self.calls += 1
        self.tokens += tokens

    def remaining(self):
        return {"calls": self.max_calls - self.calls, "tokens": self.max_tokens - self.tokens}


if __name__ == "__main__":
    budget = Budget()
    budget.consume(200)
    budget.consume(300)
    print(budget.remaining())
