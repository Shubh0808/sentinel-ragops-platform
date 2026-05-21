import { tokenize } from "./embeddings.js";

function sentenceScore(sentence, queryTokens) {
  const sentenceTokens = new Set(tokenize(sentence));
  let score = 0;
  for (const token of queryTokens) {
    if (sentenceTokens.has(token)) {
      score += 1;
    }
  }
  return score;
}

export function answerFromContext(question, contexts) {
  const queryTokens = new Set(tokenize(question));
  const candidateSentences = [];

  for (const context of contexts) {
    const sentences = context.text
      .split(/(?<=[.!?])\s+/)
      .map((sentence) => sentence.trim())
      .filter(Boolean);

    for (const sentence of sentences) {
      candidateSentences.push({
        sentence,
        citation: context.id,
        score: sentenceScore(sentence, queryTokens) + context.score
      });
    }
  }

  const selected = candidateSentences
    .sort((left, right) => right.score - left.score)
    .slice(0, 3);

  if (selected.length === 0) {
    return {
      answer: "I do not have enough grounded context to answer that yet.",
      citations: []
    };
  }

  return {
    answer: selected.map((item) => item.sentence + " [" + item.citation + "]").join(" "),
    citations: [...new Set(selected.map((item) => item.citation))]
  };
}
