"use client";

import MainContent from "@/components/MainContent";
import PageHeader from "@/components/PageHeader";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "@/components/Sidebar";

import {
  getProjects,
  addProject,
  saveProject,
  createEmptyProject,
  deleteProject,
  ProjectData,
} from "@/lib/project-store";

export default function ProjectPage() {
  const router = useRouter();

  const [projects, setProjects] = useState<ProjectData[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [projectName, setProjectName] = useState("");
  const [manufacturer, setManufacturer] = useState("");

  useEffect(() => {
    setProjects(getProjects());
  }, []);

  const createProject = () => {
    if (!projectName.trim()) return;

    const newProject: ProjectData = createEmptyProject(
      projectName.trim(),
      manufacturer.trim(),
    );

    addProject(newProject);
    setProjects((prev) => [newProject, ...prev]);

    setShowForm(false);
    setProjectName("");
    setManufacturer("");

    // show confirmation then navigate
    showToast("Projekt bol uložen");
    setTimeout(() => router.push("/"), 700);
  };

  const openNewProject = () => {
    setProjectName("");
    setManufacturer("");
    setShowForm(true);
  };

  // toast
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3000);
  };

  return (
    <div className="app-shell w-full min-w-0 min-h-dvh">
      <Sidebar active="projects" />

      <MainContent>
        <PageHeader>
          <div>
            <div className="mb-[7px] text-subtle text-[0.8125rem] font-medium">Projects</div>

            <h1>Projects</h1>
          </div>

          <button className="primary-button" onClick={openNewProject}>
            + New Project
          </button>
        </PageHeader>

        <div className="page-container px-0 m-0 w-full min-w-0 pt-0 pb-6">
          <div className="page-header mb-4">
            <span className="inline-block mb-2 text-primary text-xs font-extrabold tracking-widest">PROJECT MANAGEMENT</span>

            <h2>Your MDR certification projects</h2>

            <p>
              Select a project to continue working through the MDR certification
              workflow.
            </p>
          </div>

          <section className="project-grid grid grid-cols-[repeat(auto-fill,minmax(min(100%,20rem),1fr))] items-stretch gap-4.5">
            {projects.map((p) => (
              <div key={p.id} className="relative">
                <div
                  className="project-card p-5 flex flex-col items-start gap-3 min-h-56 border border-line rounded-card bg-surface shadow-card text-left h-full cursor-pointer wrap-anywhere"
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    saveProject(p);
                    showToast("Projekt bol uložen");
                    setTimeout(() => router.push("/"), 600);
                  }}
                >
                  <div className="w-full flex items-center justify-between flex-wrap gap-3">
                    <div className="w-12 h-12 flex items-center justify-center rounded-[9px] bg-primary text-white font-extrabold shrink-0">MDR</div>

                    <span className="px-2 py-1.5 text-sm text-muted bg-surface-soft rounded-md">Active</span>
                  </div>

                  <h3>{p.name}</h3>

                  <p>{p.manufacturer || "Manufacturer not specified"}</p>

                  <div className="project-card-footer mt-auto w-full flex items-center justify-between text-muted text-sm flex-wrap gap-3">
                    <span>MDR certification</span>

                    <div
                      className="flex flex-wrap items-center gap-2"
                    >
                      <strong>Open project →</strong>
                      <button
                        className="p-1.5 border-0 bg-transparent cursor-pointer text-base rounded-md hover:bg-[rgba(231,75,60,0.08)]"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (!confirm("Naozaj vymazať projekt?")) return;
                          deleteProject(p.id);
                          setProjects((prev) =>
                            prev.filter((x) => x.id !== p.id),
                          );
                          showToast("Projekt bol vymazaný");
                        }}
                      >
                        🗑
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            <button className="p-5 flex flex-col items-center gap-3 min-h-56 border border-line rounded-card bg-surface shadow-card text-center justify-center wrap-anywhere" onClick={openNewProject}>
              <div className="w-12 h-12 flex items-center justify-center rounded-[9px] bg-[#eef6fb] text-primary text-[1.375rem] font-bold">+</div>

              <h3>Create new project</h3>

              <p>Start a new MDR certification workflow.</p>
            </button>
          </section>

          {showForm && (
            <div className="p-4 fixed inset-0 flex items-center justify-center bg-[rgba(2,6,23,0.45)] z-60">
              <div className="p-4.5 w-[min(42.5rem,100%)] max-h-[calc(100dvh-2rem)] overflow-y-auto bg-surface rounded-card shadow-panel">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <span className="inline-block mb-2 text-primary text-xs font-extrabold tracking-widest">NEW PROJECT</span>

                    <h2>Create MDR project</h2>
                  </div>

                  <button
                    className="px-2 py-1.5 border-0 bg-transparent text-[1.375rem] leading-none cursor-pointer"
                    onClick={() => setShowForm(false)}
                  >
                    ×
                  </button>
                </div>

                <div className="form-field mb-3">
                  <label>
                    Project / device name
                    <span>*</span>
                  </label>

                  <input
                    value={projectName}
                    onChange={(e) => setProjectName(e.target.value)}
                    placeholder="e.g. AI Diagnostic System"
                  />
                </div>

                <div className="form-field mb-3">
                  <label>Manufacturer</label>

                  <input
                    value={manufacturer}
                    onChange={(e) => setManufacturer(e.target.value)}
                    placeholder="Manufacturer / organisation"
                  />
                </div>

                <div className="modal-actions flex justify-end gap-2.5 mt-2 flex-wrap items-center max-[650px]:w-full max-[650px]:items-stretch">
                  <button
                    className="secondary-button"
                    onClick={() => setShowForm(false)}
                  >
                    Cancel
                  </button>

                  <button
                    className="primary-button"
                    disabled={!projectName.trim()}
                    onClick={createProject}
                  >
                    Create project →
                  </button>
                </div>
              </div>
            </div>
          )}
          {toast && (
            <div className="px-3.5 py-2.5 fixed right-5 bottom-6 bg-surface border border-line rounded-lg [box-shadow:0_6px_18px_rgba(2,6,23,0.12)] text-ink text-[0.9375rem] z-120 max-[650px]:left-4 max-[650px]:right-4 max-[650px]:bottom-4 max-[650px]:max-w-[calc(100%-2rem)]" role="status">
              {toast}
            </div>
          )}
        </div>
      </MainContent>
    </div>
  );
}
