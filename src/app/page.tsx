"use client";

import { useEffect, useMemo, useState } from "react";
import data from "../data/data.json";
import type { AnswerValue, DataSet, Term } from "../lib/types";
import {
  chooseNextQuestion,
  confidenceFromRanking,
  rankTerms,
  shouldStop,
} from "../lib/engine";

const dataset = data as DataSet;
const MAX_QUESTIONS = 8;
const ADSENSE_CLIENT = "ca-pub-3767406092983177";
const ADSENSE_SLOT = "5092914036";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

type Stage = "home" | "question" | "result";

type RankedEntry = { term: Term; score: number };

export default function Page() {
  const [stage, setStage] = useState<Stage>("home");
  const [answers, setAnswers] = useState<Record<number, AnswerValue>>({});
  const [asked, setAsked] = useState(0);

  const ranked = useMemo<RankedEntry[]>(
    () => rankTerms(dataset.terms, answers),
    [answers]
  );

  const { confidence, margin } = useMemo(
    () => confidenceFromRanking(ranked, asked),
    [ranked, asked]
  );

  const nextQuestionIndex = useMemo(
    () =>
      chooseNextQuestion(dataset.questions, dataset.terms, answers, 5, 0.5),
    [answers]
  );

  useEffect(() => {
    if (stage === "question" && nextQuestionIndex === null) {
      setStage("result");
    }
  }, [stage, nextQuestionIndex]);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }
    try {
      window.adsbygoogle = window.adsbygoogle || [];
      (window.adsbygoogle as unknown[]).push({});
    } catch {
      // Ad blockers can break adsbygoogle; ignore quietly.
    }
  }, [stage]);

  const start = () => {
    setStage("question");
  };

  const reset = () => {
    setAnswers({});
    setAsked(0);
    setStage("home");
  };

  const answerQuestion = (value: AnswerValue) => {
    if (nextQuestionIndex === null) {
      setStage("result");
      return;
    }

    const nextAnswers = { ...answers, [nextQuestionIndex]: value };
    const nextAsked = asked + 1;
    const nextRanked = rankTerms(dataset.terms, nextAnswers);
    const nextStats = confidenceFromRanking(nextRanked, nextAsked);

    setAnswers(nextAnswers);
    setAsked(nextAsked);

    if (shouldStop(nextAsked, nextStats.confidence, nextStats.margin)) {
      setStage("result");
    }
  };

  const topCandidates = ranked.slice(0, 3).map((entry) => entry.term.name);
  const best = ranked[0];
  const second = ranked[1];
  const third = ranked[2];

  return (
    <main className="app">
      <section className="frame">
        <header className="brand">
          <span className="brand__label">制御理論概念アキネイター</span>
          <span className="brand__tone">静かな推定・研究者向け</span>
        </header>

        {stage === "home" && (
          <div className="card card--hero">
            <h1>文脈で、概念を推定する。</h1>
            <p>
              厳密な定義ではなく、研究上の文脈から制御理論の用語を推定します。
              最大8問で到達します。
            </p>
            <button className="primary" onClick={start}>
              開始する
            </button>
          </div>
        )}

        {stage === "question" && nextQuestionIndex !== null && (
          <div className="card card--question">
            <div className="progress">
              <span>進捗</span>
              <span>
                {asked}/{MAX_QUESTIONS}
              </span>
            </div>
            <div className="question">
              <span className="question__id">
                {dataset.questions[nextQuestionIndex].id}
              </span>
              <h2>{dataset.questions[nextQuestionIndex].text}</h2>
            </div>
            <div className="actions">
              <button className="primary" onClick={() => answerQuestion(1)}>
                はい
              </button>
              <button className="ghost" onClick={() => answerQuestion(0)}>
                どちらとも
              </button>
              <button className="ghost" onClick={() => answerQuestion(-1)}>
                いいえ
              </button>
            </div>
            <div className="candidates">
              <span>候補（暫定）</span>
              <p>{topCandidates.join(" / ")}</p>
            </div>
          </div>
        )}

        {stage === "result" && best && (
          <div className="card card--result">
            <span className="eyebrow">推定結果</span>
            <h1>{best.term.name}</h1>
            <p className="blurb">{best.term.blurb}</p>
            <div className="metrics">
              <div>
                <span>確信度</span>
                <strong>{Math.round(confidence * 100)}%</strong>
              </div>
              <div>
                <span>差分</span>
                <strong>{margin}</strong>
              </div>
            </div>
            <div className="near">
              <span>近い候補</span>
              <p>
                {second ? second.term.name : "-"} /{" "}
                {third ? third.term.name : "-"}
              </p>
            </div>
            <button className="primary" onClick={reset}>
              もう一回
            </button>
          </div>
        )}

        <div className="ad-slot">
          <ins
            className="adsbygoogle"
            style={{ display: "block" }}
            data-ad-client={ADSENSE_CLIENT}
            data-ad-slot={ADSENSE_SLOT}
            data-ad-format="auto"
            data-full-width-responsive="true"
          />
        </div>

        <footer className="footer">
          <a href="/privacy">プライバシーポリシー</a>
        </footer>
      </section>
    </main>
  );
}
