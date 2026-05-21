import { chunkDocuments } from "./chunker.js";
import { cosineSimilarity, embed } from "./embeddings.js";

export class VectorStore {
  #chunks = [];

  addDocuments(documents, options = {}) {
    const chunks = chunkDocuments(documents, options).map((chunk) => ({
      ...chunk,
      embedding: embed(chunk.title + " " + chunk.text)
    }));
    this.#chunks.push(...chunks);
    return chunks;
  }

  search(question, options = {}) {
    const limit = options.limit ?? 5;
    const filter = options.filter ?? {};
    const queryEmbedding = embed(question);

    return this.#chunks
      .filter((chunk) => Object.entries(filter).every(([key, value]) => chunk.metadata?.[key] === value))
      .map((chunk) => ({
        ...chunk,
        score: cosineSimilarity(queryEmbedding, chunk.embedding)
      }))
      .sort((left, right) => right.score - left.score)
      .slice(0, limit)
      .map(({ embedding, ...chunk }) => chunk);
  }

  count() {
    return this.#chunks.length;
  }

  clear() {
    this.#chunks = [];
  }
}
