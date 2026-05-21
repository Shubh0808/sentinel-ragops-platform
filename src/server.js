import { createServer } from "node:http";
import { answerFromContext } from "./rag/answerEngine.js";
import { evaluateAnswer } from "./rag/evaluator.js";
import { VectorStore } from "./rag/vectorStore.js";

const store = new VectorStore();

async function readJson(request) {
  const chunks = [];
  for await (const chunk of request) {
    chunks.push(chunk);
  }
  if (chunks.length === 0) {
    return {};
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

function send(response, status, body) {
  response.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store"
  });
  response.end(JSON.stringify(body, null, 2));
}

export function createRagServer({ vectorStore = store } = {}) {
  return createServer(async (request, response) => {
    try {
      const url = new URL(request.url, "http://localhost");

      if (request.method === "GET" && url.pathname === "/health") {
        return send(response, 200, { ok: true, chunks: vectorStore.count() });
      }

      if (request.method === "POST" && url.pathname === "/ingest") {
        const body = await readJson(request);
        const chunks = vectorStore.addDocuments(body.documents ?? [], body.options ?? {});
        return send(response, 201, { added: chunks.length, chunks: chunks.map(({ embedding, ...chunk }) => chunk) });
      }

      if (request.method === "POST" && url.pathname === "/ask") {
        const body = await readJson(request);
        const contexts = vectorStore.search(body.question, { limit: body.limit ?? 5, filter: body.filter });
        const answer = answerFromContext(body.question, contexts);
        const evaluation = evaluateAnswer({ question: body.question, answer: answer.answer, contexts });
        return send(response, 200, { question: body.question, contexts, ...answer, evaluation });
      }

      if (request.method === "POST" && url.pathname === "/eval") {
        const body = await readJson(request);
        return send(response, 200, evaluateAnswer(body));
      }

      return send(response, 404, { error: "route_not_found" });
    } catch (error) {
      return send(response, 500, { error: "server_error", message: error.message });
    }
  });
}

if (import.meta.url === "file://" + process.argv[1]) {
  const port = Number(process.env.PORT ?? 8080);
  createRagServer().listen(port, () => {
    console.log("sentinel-ragops-platform listening on http://localhost:" + port);
  });
}
