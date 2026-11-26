"use client";

import PageHeader from "@/components/PageHeader";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  getProject,
  saveStageAndComplete,
  saveStageInProgress,
} from "@/lib/project-store";
import StageControls from "@/components/StageControls";

export default function ClinicalEvaluationPage() {
  const router = useRouter();
  const [notes, setNotes] = useState("");
  const [isCompleted, setIsCompleted] = useState(false);
  const [isDirty, setIsDirty] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const saved = getProject()?.clinicalEvaluation;
      setNotes(saved?.notes ?? "");
      setIsCompleted(saved?.completed ?? false);
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  const saveDraft = () => {
    if (!isDirty && isCompleted) return;

    saveStageInProgress("clinicalEvaluation", {
      notes,
      timestamp: new Date().toISOString(),
    });
    setIsDirty(false);
    setIsCompleted(false);
  };

  const backToProject = async () => {
    saveDraft();
    await new Promise((resolve) => setTimeout(resolve, 150));
    router.push("/project");
  };

  const finishStage = async () => {
    if (!notes.trim()) {
      window.alert(
        "Please add a summary of the clinical evaluation before finishing this stage.",
      );
      return;
    }

    saveStageAndComplete("clinicalEvaluation", {
      notes,
      timestamp: new Date().toISOString(),
    });
    setIsDirty(false);
    setIsCompleted(true);

    await new Promise((resolve) => setTimeout(resolve, 150));
    router.push("/project");
  };

  return (
    <div className="app-shell w-full min-w-0 min-h-dvh">
      <main className="qualification-container px-0 mx-auto my-0 w-[min(70rem,calc(100%-2*var(--page-gutter)))] pt-10.5 pb-15 max-[650px]:w-[calc(100%-2*var(--page-gutter))] max-[650px]:pt-[25px]">
        <PageHeader>
          <div>
            <h1>Clinical Evaluation</h1>
          </div>

          <StageControls
            onPrev={() => router.push("/risk-management")}
            onSaveDraft={saveDraft}
            onBackToProject={backToProject}
            onFinish={finishStage}
            finishDisabled={isCompleted && !isDirty}
          />
        </PageHeader>

        <div className="page-container px-0 m-0 w-full min-w-0 pt-0 pb-6">
          <div className="page-header mb-4">
            <span className="inline-block mb-2 text-primary text-xs font-extrabold tracking-widest">STEP 06 · CLINICAL EVALUATION</span>
            <h2>Clinical evidence and evaluation</h2>
            <p>
              Summarise the clinical evidence supporting the safety and
              performance of the device.
            </p>
          </div>

          <section className="form-card p-5 border border-line rounded-[11px] bg-white shadow-panel mb-4 max-[650px]:p-4">
            <div className="form-field mb-3">
              <label htmlFor="clinical-evaluation-notes">
                Clinical evaluation summary
              </label>
              <textarea
                id="clinical-evaluation-notes"
                value={notes}
                onChange={(event) => {
                  setNotes(event.target.value);
                  setIsDirty(true);
                }}
                rows={8}
                placeholder="Summarise the clinical evidence, evaluation methods and conclusions..."
              />
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
