import type { AnswerValue, Question, RankedTerm, Term } from "./types";

export function sigmoid(x: number): number {
  return 1 / (1 + Math.exp(-x));
}

export function scoreTerm(
  term: Term,
  answers: Record<number, AnswerValue>
): number {
  return Object.entries(answers).reduce((sum, [index, value]) => {
    const i = Number(index);
    return sum + term.weights[i] * value;
  }, 0);
}

export function rankTerms(
  terms: Term[],
  answers: Record<number, AnswerValue>
): RankedTerm[] {
  return terms
    .map((term) => ({ term, score: scoreTerm(term, answers) }))
    .sort((a, b) => b.score - a.score);
}

export function confidenceFromRanking(
  ranked: RankedTerm[],
  asked: number
): { confidence: number; margin: number } {
  if (ranked.length < 2) {
    return { confidence: 1, margin: 999 };
  }
  const margin = ranked[0].score - ranked[1].score;
  const confidence = sigmoid(margin / Math.max(1, asked));
  return { confidence, margin };
}

export function chooseNextQuestion(
  questions: Question[],
  terms: Term[],
  answers: Record<number, AnswerValue>,
  topK = 5,
  alphaZero = 0.5
): number | null {
  const ranked = rankTerms(terms, answers);
  const candidates = ranked.slice(0, Math.min(topK, ranked.length));

  let bestIndex: number | null = null;
  let bestSeparation = -Infinity;

  questions.forEach((_question, index) => {
    if (answers[index] !== undefined) {
      return;
    }

    const pos = candidates.filter((entry) => entry.term.weights[index] === 1)
      .length;
    const neg = candidates.filter((entry) => entry.term.weights[index] === -1)
      .length;
    const zero = candidates.filter((entry) => entry.term.weights[index] === 0)
      .length;

    const separation = Math.min(pos, neg) - alphaZero * zero;
    if (separation > bestSeparation) {
      bestSeparation = separation;
      bestIndex = index;
    }
  });

  return bestIndex;
}

export function shouldStop(
  asked: number,
  confidence: number,
  margin: number,
  maxQuestions = 8,
  confidenceThreshold = 0.75,
  marginThreshold = 3
): boolean {
  return (
    asked >= 1 &&
    (asked >= maxQuestions ||
      confidence >= confidenceThreshold ||
      margin >= marginThreshold)
  );
}
