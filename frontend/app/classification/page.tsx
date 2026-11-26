"use client";

import PageHeader from "@/components/PageHeader";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  getProject,
  saveStageAndComplete,
  saveStageInProgress,
} from "@/lib/project-store";
import StageControls from "@/components/StageControls";

type QuestionOption = { value: string; label: string; description?: string };

type Question = {
  id: string;
  title: string;
  description?: string;
  options: QuestionOption[];
};

const questions: Question[] = [
  {
    id: "diagnostic",
    title: "Is the device intended for diagnostic or monitoring purposes?",
    description: "Determine if the output is used for diagnosis or monitoring.",
    options: [
      { value: "yes", label: "YES" },
      { value: "no", label: "NO" },
      { value: "unknown", label: "UNKNOWN" },
    ],
  },
  {
    id: "clinical-decision",
    title: "Can the output be used for clinical decision-making?",
    options: [
      { value: "yes", label: "YES" },
      { value: "no", label: "NO" },
    ],
  },
];

type AnswerMap = Record<string, string>;

export default function ClassificationPage() {
  const router = useRouter();

  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<AnswerMap>({});
  const [showResult, setShowResult] = useState(false);

  useEffect(() => {
    const saved = getProject()?.classification;
    if (!saved) return;

    const timer = window.setTimeout(() => {
      const savedAnswers = saved.answers ?? {};
      setAnswers(savedAnswers);
      setShowResult(
        saved.completed || questions.every((item) => !!savedAnswers[item.id]),
      );

      const firstUnanswered = questions.findIndex(
        (item) => !savedAnswers[item.id],
      );
      setCurrent(firstUnanswered < 0 ? questions.length - 1 : firstUnanswered);
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  const question = questions[current];

  const answerQuestion = (value: string) =>
    setAnswers((p) => ({ ...p, [question.id]: value }));

  const nextQuestion = () => {
    if (!answers[question.id]) return;
    if (current < questions.length - 1) setCurrent((c) => c + 1);
    else setShowResult(true);
  };

  const previousQuestion = () => setCurrent((c) => Math.max(0, c - 1));

  const determineClassification = () => {
    const diagnostic = answers["diagnostic"] === "yes";
    const clinicalDecision = answers["clinical-decision"] === "yes";

    if (clinicalDecision && diagnostic)
      return { classification: "Class IIa", rule: "Rule 11" };
    if (diagnostic)
      return { classification: "Further assessment", rule: "Annex VIII" };
    return { classification: "Class I", rule: "General" };
  };

  const finishStage = async () => {
    const allAnswered = questions.every((q) => !!answers[q.id]);
    if (!allAnswered) {
      window.alert(
        "Please complete the classification assessment before finishing this stage.",
      );
      return;
    }

    const result = determineClassification();
    const classificationData = {
      answers,
      result,
      completed: true,
      timestamp: new Date().toISOString(),
    };

    saveStageAndComplete("classification", classificationData);

    await new Promise((res) => setTimeout(res, 150));
    router.push("/project");
  };

  const saveDraft = () => {
    const data = { answers, timestamp: new Date().toISOString() };
    saveStageInProgress("classification", data);
  };

  const backToProject = async () => {
    saveDraft();
    await new Promise((res) => setTimeout(res, 150));
    router.push("/project");
  };

  const saveAndContinue = async () => {
    const result = determineClassification();
    const classificationData = {
      answers,
      result,
      completed: true,
      timestamp: new Date().toISOString(),
    };

    saveStageAndComplete("classification", classificationData);

    await new Promise((res) => setTimeout(res, 150));
    router.push("/requirements");
  };

  if (showResult) {
    const result = determineClassification();

    return (
      <div className="app-shell w-full min-w-0 min-h-dvh">
        <PageHeader>
          <div className="brand px-2 flex items-center gap-3 pt-1 pb-7">
            <div className="brand-icon w-10.5 h-10.5 flex items-center justify-center rounded-[9px] bg-primary text-white text-sm font-extrabold tracking-[0.04em] shrink-0">MDR</div>
            <div>
              <div className="brand-name text-white text-[1.0625rem] font-bold leading-[1.2]">MDR Navigator</div>
              <div className="brand-subtitle mt-1 text-sidebar-muted text-[0.8125rem] leading-[1.2]">Certification Platform</div>
            </div>
          </div>

          <StageControls
            onDashboard={() => router.push("/")}
            onSaveDraft={saveDraft}
            onBackToProject={backToProject}
            onFinish={finishStage}
            onPrimary={saveAndContinue}
            primaryLabel="Continue to Requirements →"
          />
        </PageHeader>

        <main className="qualification-container px-0 mx-auto my-0 w-[min(70rem,calc(100%-2*var(--page-gutter)))] pt-10.5 pb-15 max-[650px]:w-[calc(100%-2*var(--page-gutter))] max-[650px]:pt-[25px]">
          <div className="result-card p-8.5 border border-line rounded-[11px] bg-white shadow-panel max-[650px]:p-4">
            <div className="w-11 h-11 flex items-center justify-center mb-4.5 rounded-full bg-success-soft text-success text-[1.375rem] font-bold">✓</div>

            <span className="block mb-[9px] text-primary text-xs font-extrabold tracking-[0.08em]">STEP 03 · CLASSIFICATION</span>

            <h1>Classification assessment completed</h1>

            <p>Preliminary classification computed from your answers.</p>

            <div className="qualification-result p-[15px] border border-[#dceaf3] rounded-lg bg-[#f5fafd]">
              <div>
                <span>Preliminary classification</span>

                <strong>{result.classification}</strong>
              </div>
            </div>

            <div className="result-actions flex justify-between gap-2.5 mt-5.5 max-[650px]:flex-col">
              <button
                className="secondary-button"
                onClick={() => setShowResult(false)}
              >
                ← Review answers
              </button>

              <button className="primary-button" onClick={saveAndContinue}>
                Continue to Requirements →
              </button>

              <button className="secondary-button" onClick={finishStage}>
                Finish stage
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="app-shell w-full min-w-0 min-h-dvh">
      <PageHeader>
        <div className="brand px-2 flex items-center gap-3 pt-1 pb-7">
          <div className="brand-icon w-10.5 h-10.5 flex items-center justify-center rounded-[9px] bg-primary text-white text-sm font-extrabold tracking-[0.04em] shrink-0">MDR</div>

          <div>
            <div className="brand-name text-white text-[1.0625rem] font-bold leading-[1.2]">MDR Navigator</div>

            <div className="brand-subtitle mt-1 text-sidebar-muted text-[0.8125rem] leading-[1.2]">Certification Platform</div>
          </div>
        </div>

        <StageControls
          onPrev={() => router.push("/qualification")}
          onSaveDraft={saveDraft}
          onBackToProject={backToProject}
        />
      </PageHeader>

      <main className="qualification-container px-0 mx-auto my-0 w-[min(70rem,calc(100%-2*var(--page-gutter)))] pt-10.5 pb-15 max-[650px]:w-[calc(100%-2*var(--page-gutter))] max-[650px]:pt-[25px]">
        <div className="qualification-header mb-[25px]">
          <span className="block mb-[9px] text-primary text-xs font-extrabold tracking-[0.08em]">STEP 03 · CLASSIFICATION</span>

          <h1>Medical Device Classification</h1>

          <p>
            Walk through a short assessment to derive a preliminary
            classification.
          </p>
        </div>

        <div className="question-card p-[27px] border border-line rounded-[11px] bg-white shadow-panel max-[650px]:p-4">
          <div className="text-subtle text-xs font-extrabold tracking-widest">QUESTION {current + 1}</div>

          <h2>{question.title}</h2>

          {question.description && (
            <p className="mx-0 max-w-[780px] mt-2.5 mb-[19px] text-muted text-sm leading-[1.65]">{question.description}</p>
          )}

          <div className="flex flex-col gap-[9px]">
            {question.options.map((option) => (
              <button
                key={option.value}
                type="button"
                className={`answer-button p-3.5 w-full grid grid-cols-[20px_minmax(0,1fr)_20px] items-center gap-3 border border-line rounded-lg bg-white text-left [transition:border-color_0.15s_ease,background_0.15s_ease,box-shadow_0.15s_ease] hover:border-[#b9d4e5] hover:bg-[#fbfdff] ${answers[question.id] === option.value ? "selected" : ""} `}
                onClick={() => answerQuestion(option.value)}
              >
                <div>
                  <strong>{option.label}</strong>

                  {option.description && <span>{option.description}</span>}
                </div>
              </button>
            ))}
          </div>

          <div className="question-actions flex flex-wrap items-center gap-2.5 max-[650px]:w-full max-[650px]:items-stretch">
            <button
              type="button"
              className="secondary-button"
              disabled={current === 0}
              onClick={previousQuestion}
            >
              ← Previous
            </button>

            <button
              type="button"
              className="primary-button"
              disabled={!answers[question.id]}
              onClick={nextQuestion}
            >
              {current === questions.length - 1
                ? "Complete assessment"
                : "Continue →"}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
