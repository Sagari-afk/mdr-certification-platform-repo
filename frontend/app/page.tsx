"use client";

import MainContent from "@/components/MainContent";
import PageHeader from "@/components/PageHeader";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import {
  getProject,
  ProjectData,
  setStageCompletion,
  saveStageAndComplete,
} from "@/lib/project-store";
import { getRiskManagementReadiness } from "@/lib/risk-management";

function buildWorkflow(project: ProjectData | null) {
  const base = [
    {
      number: 1,
      key: "qualification",
      title: "Regulatory Qualification",
      description: "Overenie, či produkt spadá pod MDR.",
      path: "/qualification",
    },
    {
      number: 2,
      key: "intendedPurpose",
      title: "Intended Purpose",
      description: "Definovanie určeného účelu zdravotníckej pomôcky.",
      path: "/intended-purpose",
    },
    {
      number: 3,
      key: "classification",
      title: "Classification",
      description: "Určenie klasifikácie podľa Annex VIII.",
      path: "/classification",
    },
    {
      number: 4,
      key: "requirements",
      title: "Applicable Requirements",
      description: "Identifikácia príslušných regulačných požiadaviek.",
      path: "/requirements",
    },
    {
      number: 5,
      key: "riskManagement",
      title: "Risk Management",
      description: "Identifikácia a riadenie rizík.",
      path: "/risk-management",
    },
    {
      number: 6,
      key: "clinicalEvaluation",
      title: "Clinical Evaluation",
      description: "Posúdenie klinických dôkazov.",
      path: "/clinical-evaluation",
    },
    {
      number: 7,
      key: "technicalDocumentation",
      title: "Technical Documentation",
      description: "Príprava technickej dokumentácie.",
      path: "/technical-documentation",
    },
    {
      number: 8,
      key: "conformityAssessment",
      title: "Conformity Assessment",
      description: "Výber a realizácia postupu posudzovania zhody.",
      path: "/conformity-assessment",
    },
    {
      number: 9,
      key: "notifiedBody",
      title: "Notified Body",
      description: "Posúdenie zdravotníckej pomôcky notifikovanou osobou.",
      path: "/notified-body",
    },
    {
      number: 10,
      key: "declarationOfConformity",
      title: "EU Declaration of Conformity",
      description: "Vypracovanie EÚ vyhlásenia o zhode.",
      path: "/declaration",
    },
    {
      number: 11,
      key: "ceMarking",
      title: "CE Marking",
      description: "Umiestnenie označenia CE.",
      path: "/ce-marking",
    },
    {
      number: 12,
      key: "eudamed",
      title: "EUDAMED & Market Placement",
      description: "Registrácia a uvedenie pomôcky na trh.",
      path: "/eudamed",
    },
    {
      number: 13,
      key: "postMarketSurveillance",
      title: "Post-Market Surveillance",
      description: "Monitorovanie pomôcky po uvedení na trh.",
      path: "/post-market-surveillance",
    },
  ] as const;

  return base.map((item) => {
    const stage = project?.[item.key];
    const storedAsCompleted = stage?.completed ?? false;
    const riskNeedsReview =
      item.key === "riskManagement" &&
      storedAsCompleted &&
      !getRiskManagementReadiness(project).canComplete;
    const completed = storedAsCompleted && !riskNeedsReview;
    const inProgress =
      !completed &&
      !!stage &&
      (riskNeedsReview ||
        ("inProgress" in stage && stage.inProgress === true));
    return {
      ...item,
      status: completed ? "completed" : inProgress ? "progress" : "pending",
    };
  });
}

export default function Home() {
  const router = useRouter();

  const [selectedStep, setSelectedStep] = useState(0);
  const [project, setProject] = useState<ProjectData | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    setProject(getProject());
  }, []);

  useEffect(() => {
    const onProjectsUpdated = () => setProject(getProject());
    window.addEventListener("mdr-projects-updated", onProjectsUpdated);
    window.addEventListener("mdr-current-project-changed", onProjectsUpdated);
    return () => {
      window.removeEventListener("mdr-projects-updated", onProjectsUpdated);
      window.removeEventListener(
        "mdr-current-project-changed",
        onProjectsUpdated,
      );
    };
  }, []);

  const workflow = buildWorkflow(project);

  const step = workflow[selectedStep];

  const completedSteps = workflow.filter(
    (item) => item.status === "completed",
  ).length;

  const progress = Math.round((completedSteps / workflow.length) * 100);

  const openStep = (index: number) => {
    setSelectedStep(index);
  };

  return (
    <div className="app-shell w-full min-w-0 min-h-dvh">
      <Sidebar active="dashboard" />

      <MainContent>
        <PageHeader>
          <div>
            <div className="mb-[7px] text-subtle text-[0.8125rem] font-medium">
              Projects{project?.name ? ` / ${project.name}` : ""}
            </div>

            <h1>{project?.name || ""}</h1>

            {project?.manufacturer && (
              <p className="topbar-subtitle">{project.manufacturer}</p>
            )}
          </div>

          <div className="topbar-actions flex items-center gap-2.5 flex-wrap max-[650px]:w-full max-[650px]:items-stretch">
            <button className="secondary-button">Save Progress</button>

            <button className="primary-button">Export MDR Report</button>
          </div>
        </PageHeader>

        <section className="summary-grid grid grid-cols-[minmax(220px,1.15fr)_minmax(190px,1fr)_minmax(190px,1fr)_minmax(190px,1fr)] gap-3.5 mb-4.5 max-[1200px]:grid-cols-2 max-[650px]:grid-cols-1">
          <div className="summary-card p-5 min-h-[130px] border border-line rounded-card bg-surface shadow-card">
            <div className="mb-3.5 text-subtle text-xs font-extrabold tracking-[0.08em]">PROJECT STATUS</div>

            <div className="progress-row flex items-center gap-3">
              <div className="progress-circle w-13 h-13 flex items-center justify-center [border:4px_solid_#d9eaf5] rounded-full bg-white">
                <div>{progress}%</div>
              </div>

              <div>
                <strong>In progress</strong>

                <p>
                  {completedSteps} of {workflow.length} stages completed
                </p>
              </div>
            </div>
          </div>

          <div className="summary-card p-5 min-h-[130px] border border-line rounded-card bg-surface shadow-card">
            <div className="mb-3.5 text-subtle text-xs font-extrabold tracking-[0.08em]">DEVICE CLASSIFICATION</div>

            <div className="summary-value text-ink text-lg font-bold tracking-[-0.02em]">
              {project?.classification?.class ??
                project?.classification?.result?.classification ??
                "Not assessed"}
            </div>

            <p>
              {project?.classification?.rule ??
                project?.classification?.result?.rule ??
                "From the Classification stage"}
            </p>
          </div>

          <div className="summary-card p-5 min-h-[130px] border border-line rounded-card bg-surface shadow-card">
            <div className="mb-3.5 text-subtle text-xs font-extrabold tracking-[0.08em]">CURRENT STAGE</div>

            <div className="summary-value text-ink text-lg font-bold tracking-[-0.02em] current">{step.title}</div>

            <p>
              Step {step.number} of {workflow.length}
            </p>
          </div>

          <div className="summary-card p-5 min-h-[130px] border border-line rounded-card bg-surface shadow-card">
            <div className="mb-3.5 text-subtle text-xs font-extrabold tracking-[0.08em]">COMPLIANCE</div>

            <div className="text-warning text-[0.9375rem] font-bold">● Action required</div>

            <p>Human verification required</p>
          </div>
        </section>

        <section className="workspace grid grid-cols-[minmax(0,1.55fr)_minmax(350px,0.85fr)] gap-4.5 items-start max-[1200px]:grid-cols-1">
          <div className="border border-line rounded-card bg-surface shadow-card overflow-hidden">
            <div className="panel-header p-5 flex items-start justify-between [border-bottom:1px_solid_var(--color-line-soft)]">
              <div>
                <h2>MDR Certification Workflow</h2>

                <p>
                  Guided certification process according to Regulation (EU)
                  2017/745
                </p>
              </div>

              <span className="px-2 py-[5px] border border-line rounded bg-surface-soft text-muted text-xs font-semibold">13 stages</span>
            </div>

            <div className="flex flex-col">
              {workflow.map((item, index) => (
                <button
                  key={item.number}
                  className={`workflow-item px-[19px] py-[13px] relative w-full grid grid-cols-[36px_minmax(0,1fr)_auto] items-center gap-3 border-0 [border-bottom:1px_solid_var(--color-line-soft)] bg-white text-left [transition:background_0.15s_ease,box-shadow_0.15s_ease] hover:bg-[#fafcfe] max-[850px]:grid-cols-[32px_minmax(0,1fr)] ${selectedStep === index ? "selected" : ""} `}
                  onClick={() => {
                    setSelectedStep(index);
                    router.push(item.path);
                  }}
                >
                  <div className={`step-circle w-7.5 h-7.5 flex items-center justify-center rounded-full text-xs font-bold ${item.status} `}>
                    {item.status === "completed" ? "✓" : item.number}
                  </div>

                  <div>
                    <div className="text-ink text-sm font-bold">{item.title}</div>

                    <div className="mt-1 text-muted text-xs leading-[1.4]">
                      {item.description}
                    </div>
                  </div>

                  <span className={`status-badge px-[7px] py-[5px] min-w-18.5 rounded text-center text-xs font-bold ${item.status} `}>
                    {item.status === "completed"
                      ? "View / edit"
                      : item.status === "progress"
                        ? "In progress"
                        : "Pending"}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <aside className="border border-line rounded-card bg-surface shadow-card sticky top-6 overflow-hidden max-[1200px]:static">
            <div className="detail-top p-[21px] [border-bottom:1px_solid_var(--color-line-soft)]">
              <span className="inline-block mb-2 text-primary text-xs font-extrabold tracking-widest">STEP {step.number}</span>

              <h2>{step.title}</h2>

              <span className="px-2 py-[5px] inline-block rounded bg-primary-soft text-primary text-xs font-bold">
                {step.status === "progress"
                  ? "In progress"
                  : step.status === "completed"
                    ? "Completed"
                    : "Pending"}
              </span>
            </div>

            <div className="detail-section px-[21px] py-4.5 [border-bottom:1px_solid_var(--color-line-soft)]">
              <h3>Purpose</h3>

              <p>{step.description}</p>

              <p className="mt-[9px] text-muted">
                This stage represents a regulatory checkpoint within the MDR
                certification process. Required evidence must be provided and
                verified before proceeding to the next stage.
              </p>
            </div>

            <div className="detail-section px-[21px] py-4.5 [border-bottom:1px_solid_var(--color-line-soft)]">
              <h3>Required evidence</h3>

              <label className="check-row flex items-start gap-[9px] mb-2.5 text-[#475569] text-[0.8125rem] leading-[1.4] cursor-pointer">
                <input type="checkbox" />
                Regulatory assessment completed
              </label>

              <label className="check-row flex items-start gap-[9px] mb-2.5 text-[#475569] text-[0.8125rem] leading-[1.4] cursor-pointer">
                <input type="checkbox" />
                Supporting documentation available
              </label>

              <label className="check-row flex items-start gap-[9px] mb-2.5 text-[#475569] text-[0.8125rem] leading-[1.4] cursor-pointer">
                <input type="checkbox" />
                Evidence reviewed
              </label>

              <label className="check-row flex items-start gap-[9px] mb-2.5 text-[#475569] text-[0.8125rem] leading-[1.4] cursor-pointer">
                <input type="checkbox" />
                Compliance decision documented
              </label>
            </div>

            <div className="detail-section px-[21px] py-4.5 [border-bottom:1px_solid_var(--color-line-soft)]">
              <h3>Regulatory basis</h3>

              <div className="source px-2.5 py-[9px] flex flex-col mb-[7px] border border-line-soft rounded-md bg-surface-soft">
                <strong>Regulation (EU) 2017/745</strong>

                <span>Medical Device Regulation</span>
              </div>

              <div className="source px-2.5 py-[9px] flex flex-col mb-[7px] border border-line-soft rounded-md bg-surface-soft">
                <strong>MDCG Guidance</strong>

                <span>Relevant regulatory guidance</span>
              </div>
            </div>

            <div className="detail-actions px-[21px] py-4 flex justify-between gap-2 max-[650px]:flex-col">
              <button
                className="secondary-button"
                disabled={selectedStep === 0}
                onClick={() => setSelectedStep(Math.max(0, selectedStep - 1))}
              >
                ← Previous
              </button>

              <button
                className="secondary-button"
                onClick={() => {
                  if (!step.key) return;
                  if (step.key === "riskManagement") {
                    if (!getRiskManagementReadiness(getProject()).canComplete) {
                      showToast("Complete the Risk Management readiness checks first.");
                      return;
                    }

                    saveStageAndComplete("riskManagement", {});
                    setProject(getProject());
                    showToast("Risk Management stage completed");
                    return;
                  }

                  try {
                    saveStageAndComplete(step.key, {});
                  } catch {
                    setStageCompletion(step.key, true);
                  }

                  setProject(getProject());
                  showToast("Krok uložený");
                }}
                disabled={step.status === "completed"}
              >
                Save stage
              </button>

              <button
                className="primary-button"
                onClick={() => router.push(step.path)}
              >
                Open stage →
              </button>
            </div>
          </aside>
        </section>
      </MainContent>
    </div>
  );
}
