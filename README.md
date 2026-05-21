# Sentinel RAGOps Platform

[![CI](https://github.com/Shubh0808/sentinel-ragops-platform/actions/workflows/ci.yml/badge.svg)](https://github.com/Shubh0808/sentinel-ragops-platform/actions/workflows/ci.yml)
![Node](https://img.shields.io/badge/node-%3E%3D20-339933)
![License](https://img.shields.io/badge/license-MIT-blue)

An advanced GenAI engineering project that treats a RAG application like a
production system: ingestion, chunking, retrieval, grounded answers, automated
evaluation, audit-friendly citations, and CI quality gates.

## What makes it portfolio-grade

- Deterministic local embedding pipeline for repeatable tests and demos.
- Retrieval service with metadata filters, cosine search, and source citations.
- RAG evaluation layer for answer relevance, context coverage, and citation
  health.
- Minimal HTTP API with health checks and JSON-only contracts.
- Docker and GitHub Actions workflow with tests, syntax checks, dependency
  audit, and container build validation.
- Security notes for safe secret handling and provider swaps.

## Architecture

```mermaid
flowchart LR
  UI[Operator UI] --> API[Node API]
  API --> Ingest[Document Ingestion]
  Ingest --> Chunker[Chunker]
  Chunker --> Embed[Embedding Adapter]
  Embed --> Store[Vector Store]
  API --> Retrieve[Retriever]
  Retrieve --> Store
  Retrieve --> Answer[Grounded Answer Engine]
  Answer --> Eval[Quality Evaluator]
  Eval --> API
```

## Quick start

```bash
npm test
npm start
curl -X POST http://localhost:8080/ingest \
  -H "content-type: application/json" \
  -d '{"documents":[{"id":"runbook-1","title":"Payment Runbook","text":"Check queue lag, database CPU, and failed payment webhooks."}]}'
curl -X POST http://localhost:8080/ask \
  -H "content-type: application/json" \
  -d '{"question":"What should I check for payment incidents?"}'
```

## API surface

| Route | Method | Purpose |
| --- | --- | --- |
| `/health` | GET | Liveness and loaded document count. |
| `/ingest` | POST | Adds documents to the in-memory vector store. |
| `/ask` | POST | Retrieves context and returns an answer with citations. |
| `/eval` | POST | Scores an answer against retrieved evidence. |

## Roadmap

- Add OpenAI, Azure OpenAI, and local Ollama providers behind the same adapter.
- Persist vectors in Postgres + pgvector.
- Export traces to OpenTelemetry.
- Add prompt-injection classifiers and PII redaction.
