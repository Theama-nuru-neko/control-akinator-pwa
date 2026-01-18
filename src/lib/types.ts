export type AnswerValue = -1 | 0 | 1;

export type Question = {
  id: string;
  text: string;
};

export type Term = {
  id: string;
  name: string;
  weights: number[];
  blurb: string;
};

export type RankedTerm = {
  term: Term;
  score: number;
};

export type DataSet = {
  questions: Question[];
  terms: Term[];
};
