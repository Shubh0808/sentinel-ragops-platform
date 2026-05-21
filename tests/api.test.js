import test from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { createRagServer } from "../src/server.js";
import { VectorStore } from "../src/rag/vectorStore.js";

test("api ingests documents and answers questions", async () => {
  const server = createRagServer({ vectorStore: new VectorStore() });
  server.listen(0);
  await once(server, "listening");
  const { port } = server.address();
  const base = "http://127.0.0.1:" + port;

  const ingest = await fetch(base + "/ingest", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      documents: [{ id: "ops", title: "Ops", text: "Restart workers only after checking queue lag and error budget burn." }]
    })
  });
  assert.equal(ingest.status, 201);

  const ask = await fetch(base + "/ask", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ question: "When should workers restart?" })
  });
  const payload = await ask.json();
  assert.equal(ask.status, 200);
  assert.ok(payload.contexts.length > 0);
  assert.match(payload.answer, /workers/i);

  server.close();
});
