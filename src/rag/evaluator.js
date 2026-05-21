import { tokenize } from "./embeddings.js";

const stopWords = new Set(["a", "an", "and", "are", "during", "for", "how", "i", "is", "it", "of", "should", "the", "to", "what"]);

function signalTokens(text) {
  return new Set(tokenize(text).filter((token) => token.length > 2 && !stopWords.has(token)));
}

export function evaluateAnswer({ question, answer, contexts }) {
  const answerTokens = signalTokens(answer);
  const questionTokens = signalTokens(question);
  const contextText = contexts.map((context) => context.text).join(" ");
  const contextTokens = signalTokens(contextText);

  const relevantQuestionTokens = [...questionTokens].filter((token) => answerTokens.has(token));
  const groundedAnswerTokens = [...answerTokens].filter((token) => contextTokens.has(token));
  const citationIds = new Set(contexts.map((context) => context.id));
  const answerCitations = [...String(answer).matchAll(/\[([^\]]+)\]/g)].map((match) => match[1]);
  const validCitations = answerCitations.filter((citation) => citationIds.has(citation));

  const relevance = questionTokens.size === 0 ? 0 : relevantQuestionTokens.length / questionTokens.size;
  const groundedness = answerTokens.size === 0 ? 0 : groundedAnswerTokens.length / answerTokens.size;
  const citationHealth = answerCitations.length === 0 ? 0 : validCitations.length / answerCitations.length;
  const score = Number(((relevance * 0.35) + (groundedness * 0.45) + (citationHealth * 0.2)).toFixed(3));

  return {
    score,
    relevance: Number(relevance.toFixed(3)),
    groundedness: Number(groundedness.toFixed(3)),
    citationHealth: Number(citationHealth.toFixed(3)),
    pass: score >= 0.65
  };
}
