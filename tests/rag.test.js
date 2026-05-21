import test from "node:test";
import assert from "node:assert/strict";
import { answerFromContext } from "../src/rag/answerEngine.js";
import { evaluateAnswer } from "../src/rag/evaluator.js";
import { VectorStore } from "../src/rag/vectorStore.js";

test("retrieves relevant chunks and produces cited answers", () => {
  const store = new VectorStore();
  store.addDocuments([
    {
      id: "runbook-payments",
      title: "Payments Incident Runbook",
      text: "Payment incidents require checking webhook failures. Inspect queue lag and database CPU before scaling workers.",
      metadata: { service: "payments" }
    },
    {
      id: "runbook-search",
      title: "Search Runbook",
      text: "Search incidents usually start with index freshness and cache hit ratio."
    }
  ]);

  const contexts = store.search("How do I respond to payment webhook failures?", { limit: 2 });
  const result = answerFromContext("How do I respond to payment webhook failures?", contexts);

  assert.equal(contexts[0].documentId, "runbook-payments");
  assert.match(result.answer, /webhook/i);
  assert.ok(result.citations.length > 0);
});

test("evaluation rewards grounded cited answers", () => {
  const contexts = [{ id: "a", text: "Queue lag and database CPU should be checked during payment incidents." }];
  const result = evaluateAnswer({
    question: "What should I check during payment incidents?",
    answer: "Check queue lag and database CPU. [a]",
    contexts
  });

  assert.ok(result.score >= 0.65);
  assert.equal(result.pass, true);
});
