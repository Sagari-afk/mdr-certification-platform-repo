"use client";

import MainContent from "@/components/MainContent";
import PageHeader from "@/components/PageHeader";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import {
  getProject,
  saveStageData,
  saveStageAndComplete,
  saveStageInProgress,
} from "@/lib/project-store";
import { useAutosave } from "@/lib/use-autosave";
import StageControls from "@/components/StageControls";

type FormData = {
  deviceName: string;
  manufacturer: string;
  intendedPurpose: string;
  targetUsers: string;
  targetPatients: string;
  medicalCondition: string;
  clinicalUse: string;
  environment: string;
  primaryFunction: string;
};

const initialForm: FormData = {
  deviceName: "",
  manufacturer: "",
  intendedPurpose: "",
  targetUsers: "",
  targetPatients: "",
  medicalCondition: "",
  clinicalUse: "",
  environment: "",
  primaryFunction: "",
};

export default function IntendedPurposePage() {
  const router = useRouter();

  const [form, setForm] = useState<FormData>(initialForm);
  const [isDirty, setIsDirty] = useState(false);

  const { saveNow } = useAutosave("intendedPurpose", form, {
    delay: 1000,
    enabled: isDirty,
  });

  useEffect(() => {
    let restoredForm: FormData | null = null;
    const project = getProject();
    if (project?.intendedPurpose) {
      restoredForm = {
        ...initialForm,
        ...project.intendedPurpose,
      };
    } else {
      const savedPurpose = localStorage.getItem("mdr-intended-purpose");
      if (savedPurpose) {
        try {
          const parsed = JSON.parse(savedPurpose);
          restoredForm = {
            ...initialForm,
            ...parsed,
          };
          saveStageData("intendedPurpose", parsed);
        } catch {
          console.error("Unable to load intended purpose data.");
        }
      }
    }

    if (restoredForm) {
      const timer = window.setTimeout(() => {
        setForm(restoredForm);
      }, 0);
      return () => window.clearTimeout(timer);
    }
  }, []);

  const updateField = (field: keyof FormData, value: string) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
    setIsDirty(true);
  };

  const saveAndContinue = async () => {
    // manual save
    await saveNow();

    setTimeout(() => {
      router.push("/classification");
    }, 400);
  };

  const saveDraft = async () => {
    saveStageInProgress("intendedPurpose", form);
  };

  const backToProject = async () => {
    await saveNow();
    await new Promise((res) => setTimeout(res, 150));
    router.push("/project");
  };

  const finishStage = async () => {
    // ensure latest data saved then mark complete
    if (!isValid) {
      // do not allow finishing if required fields are missing
      window.alert(
        "Please complete required fields before finishing this stage.",
      );
      return;
    }

    await saveNow();
    // prefer atomic helper in project-store
    saveStageAndComplete("intendedPurpose", form);

    // refresh local UI from persisted project, then navigate
    try {
      const proj = getProject();
      if (proj?.intendedPurpose) {
        setForm({
          ...initialForm,
          ...(proj.intendedPurpose as Partial<FormData>),
        });
      }
    } catch {}

    await new Promise((res) => setTimeout(res, 200));
    router.push("/project");
  };

  const isValid =
    form.deviceName.trim() &&
    form.manufacturer.trim() &&
    form.intendedPurpose.trim() &&
    form.targetUsers.trim() &&
    form.primaryFunction.trim();

  return (
    <div className="app-shell w-full min-w-0 min-h-dvh">
      <Sidebar active="workflow" />

      <MainContent>
        <PageHeader>
          <div>
            <div className="mb-[7px] text-subtle text-[0.8125rem] font-medium">
              Projects / AI Medical Device / Intended Purpose
            </div>

            <h1>Intended Purpose</h1>
          </div>

          <StageControls
            onPrev={() => router.push("/qualification")}
            onSaveDraft={saveDraft}
            onBackToProject={backToProject}
            onFinish={finishStage}
            onPrimary={saveAndContinue}
            primaryDisabled={!isValid}
          />
        </PageHeader>

        <div className="page-container px-0 m-0 w-full min-w-0 pt-0 pb-6">
          <div className="page-header mb-4">
            <span className="inline-block mb-2 text-primary text-xs font-extrabold tracking-widest">STEP 02 · INTENDED PURPOSE</span>

            <h2>Define the intended purpose of the medical device</h2>

            <p>
              The intended purpose is one of the key elements used throughout
              the MDR assessment. Provide a clear description of what the device
              is intended to do, for whom and in which clinical context.
            </p>
          </div>

          <div>
            <div className="progress-header flex items-center justify-between mb-[9px] text-subtle text-xs flex-wrap gap-3">
              <span>Certification progress</span>
              <strong>Step 2 of 13</strong>
            </div>

            <div className="w-full h-[5px] overflow-hidden rounded-[99px] bg-[#e8edf2]">
              <div className="h-full rounded-[inherit] bg-primary [transition:width_0.25s_ease]" style={{ width: "15%" }} />
            </div>
          </div>

          <section className="form-card p-5 border border-line rounded-[11px] bg-white shadow-panel mb-4 max-[650px]:p-4">
            <div className="form-card-header flex items-center gap-3 mb-3.5 flex-wrap">
              <div>
                <span>01</span>

                <div>
                  <h3>Device identification</h3>

                  <p>Basic information about the product being assessed.</p>
                </div>
              </div>
            </div>

            <div className="form-grid grid grid-cols-2 gap-4 max-[900px]:grid-cols-1">
              <div className="form-field mb-3">
                <label>
                  Device name
                  <span>*</span>
                </label>

                <input
                  value={form.deviceName}
                  onChange={(e) => updateField("deviceName", e.target.value)}
                  placeholder="e.g. AI Diagnostic Assistant"
                />
              </div>

              <div className="form-field mb-3">
                <label>
                  Manufacturer
                  <span>*</span>
                </label>

                <input
                  value={form.manufacturer}
                  onChange={(e) => updateField("manufacturer", e.target.value)}
                  placeholder="Manufacturer / organisation"
                />
              </div>
            </div>
          </section>

          <section className="form-card p-5 border border-line rounded-[11px] bg-white shadow-panel mb-4 max-[650px]:p-4">
            <div className="form-card-header flex items-center gap-3 mb-3.5 flex-wrap">
              <div>
                <span>02</span>

                <div>
                  <h3>Intended purpose</h3>

                  <p>
                    Describe the medical purpose and function of the device.
                  </p>
                </div>
              </div>
            </div>

            <div className="form-field mb-3">
              <label>
                What is the intended medical purpose of the device?
                <span>*</span>
              </label>

              <textarea
                value={form.intendedPurpose}
                onChange={(e) => updateField("intendedPurpose", e.target.value)}
                placeholder="Describe what the device is intended to achieve..."
                rows={5}
              />

              <small>
                Describe the intended medical purpose as precisely as possible.
                Avoid describing technical implementation details unless they
                are relevant to the medical function.
              </small>
            </div>

            <div className="form-field mb-3">
              <label>
                What is the primary function of the device?
                <span>*</span>
              </label>

              <textarea
                value={form.primaryFunction}
                onChange={(e) => updateField("primaryFunction", e.target.value)}
                placeholder="e.g. Analyse medical images and identify potential abnormalities..."
                rows={4}
              />
            </div>
          </section>

          <section className="form-card p-5 border border-line rounded-[11px] bg-white shadow-panel mb-4 max-[650px]:p-4">
            <div className="form-card-header flex items-center gap-3 mb-3.5 flex-wrap">
              <div>
                <span>03</span>

                <div>
                  <h3>Intended users and population</h3>

                  <p>
                    Define who will use the device and who the device is
                    intended for.
                  </p>
                </div>
              </div>
            </div>

            <div className="form-grid grid grid-cols-2 gap-4 max-[900px]:grid-cols-1">
              <div className="form-field mb-3">
                <label>
                  Intended users
                  <span>*</span>
                </label>

                <textarea
                  value={form.targetUsers}
                  onChange={(e) => updateField("targetUsers", e.target.value)}
                  placeholder="e.g. physicians, radiologists, laboratory personnel..."
                  rows={4}
                />
              </div>

              <div className="form-field mb-3">
                <label>Intended patient population</label>

                <textarea
                  value={form.targetPatients}
                  onChange={(e) =>
                    updateField("targetPatients", e.target.value)
                  }
                  placeholder="Describe the intended patient population..."
                  rows={4}
                />
              </div>
            </div>
          </section>

          <section className="form-card p-5 border border-line rounded-[11px] bg-white shadow-panel mb-4 max-[650px]:p-4">
            <div className="form-card-header flex items-center gap-3 mb-3.5 flex-wrap">
              <div>
                <span>04</span>

                <div>
                  <h3>Clinical context</h3>

                  <p>
                    Specify the medical condition and environment in which the
                    device is intended to operate.
                  </p>
                </div>
              </div>
            </div>

            <div className="form-field mb-3">
              <label>Medical condition or clinical indication</label>

              <textarea
                value={form.medicalCondition}
                onChange={(e) =>
                  updateField("medicalCondition", e.target.value)
                }
                placeholder="e.g. detection of pulmonary abnormalities..."
                rows={4}
              />
            </div>

            <div className="form-grid grid grid-cols-2 gap-4 max-[900px]:grid-cols-1">
              <div className="form-field mb-3">
                <label>Clinical use</label>

                <select
                  value={form.clinicalUse}
                  onChange={(e) => updateField("clinicalUse", e.target.value)}
                >
                  <option value="">Select clinical context</option>

                  <option value="diagnosis">Diagnosis</option>

                  <option value="screening">Screening</option>

                  <option value="monitoring">Monitoring</option>

                  <option value="prediction">Prediction / prognosis</option>

                  <option value="treatment">Treatment support</option>

                  <option value="other">Other</option>
                </select>
              </div>

              <div className="form-field mb-3">
                <label>Intended environment</label>

                <select
                  value={form.environment}
                  onChange={(e) => updateField("environment", e.target.value)}
                >
                  <option value="">Select environment</option>

                  <option value="hospital">Hospital</option>

                  <option value="clinic">Clinical practice</option>

                  <option value="laboratory">Laboratory</option>

                  <option value="home">Home healthcare</option>

                  <option value="mobile">Mobile environment</option>

                  <option value="other">Other</option>
                </select>
              </div>
            </div>
          </section>

          <div className="regulatory-note px-4 py-3.5 flex items-start gap-3 mt-[15px] border border-line rounded-lg bg-white">
            <div>⚖</div>

            <div>
              <strong>Regulatory checkpoint</strong>

              <p>
                The intended purpose should remain consistent throughout the
                technical documentation, risk management, clinical evaluation
                and conformity assessment process.
              </p>
            </div>
          </div>

          <StageControls
            onPrev={() => router.push("/qualification")}
            onSaveDraft={saveDraft}
            onBackToProject={backToProject}
            onFinish={finishStage}
            onPrimary={saveAndContinue}
            primaryDisabled={!isValid}
          />
        </div>
      </MainContent>
    </div>
  );
}
