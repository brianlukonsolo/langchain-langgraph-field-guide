"""A deliberately transparent lexical retrieval baseline, not a vector database."""
import re
from dataclasses import dataclass


@dataclass(frozen=True)
class Document:
    id: str
    tenant: str
    text: str


DOCUMENTS = (
    Document("P-1", "acme", "Refund requests must be submitted within 30 days. Human review is required."),
    Document("P-2", "acme", "Account access issues require identity verification before resetting credentials."),
    Document("P-9", "north", "Refund requests are reviewed within 14 days under North policy."),
)


def retrieve(verified_tenant: str, question: str, limit: int = 3) -> list[Document]:
    if not 1 <= limit <= 10:
        raise ValueError("limit must be between 1 and 10")
    terms = set(re.findall(r"[a-z]+", question.lower())) - {"the", "a", "is", "what", "my", "i"}
    scored = []
    for doc in DOCUMENTS:
        # Filter before ranking and before anything enters model context.
        if doc.tenant != verified_tenant:
            continue
        score = len(terms.intersection(re.findall(r"[a-z]+", doc.text.lower())))
        if score:
            scored.append((score, doc))
    return [doc for _, doc in sorted(scored, key=lambda row: (-row[0], row[1].id))[:limit]]


if __name__ == "__main__":
    for document in retrieve("acme", "refund"):
        print(document)
