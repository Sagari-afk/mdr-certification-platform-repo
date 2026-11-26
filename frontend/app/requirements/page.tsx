"use client";

import PageHeader from "@/components/PageHeader";
import { useRouter } from "next/navigation";
import { saveStageAndComplete, saveStageInProgress } from "@/lib/project-store";
import StageControls from "@/components/StageControls";

export default function RequirementsPage() {
  const router = useRouter();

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
          onSaveDraft={() =>
            saveStageInProgress("requirements", {
              timestamp: new Date().toISOString(),
            })
          }
          onBackToProject={async () => {
            saveStageInProgress("requirements", {
              timestamp: new Date().toISOString(),
            });
            await new Promise((res) => setTimeout(res, 150));
            router.push("/project");
          }}
          onPrimary={async () => {
            saveStageAndComplete("requirements", {
              timestamp: new Date().toISOString(),
            });
            await new Promise((res) => setTimeout(res, 150));
            router.push("/risk-management");
          }}
          primaryLabel="Continue →"
          onFinish={async () => {
            saveStageAndComplete("requirements", {
              timestamp: new Date().toISOString(),
            });
            await new Promise((res) => setTimeout(res, 150));
            router.push("/project");
          }}
        />
      </PageHeader>

      <main className="qualification-container px-0 mx-auto my-0 w-[min(70rem,calc(100%-2*var(--page-gutter)))] pt-10.5 pb-15 max-[650px]:w-[calc(100%-2*var(--page-gutter))] max-[650px]:pt-[25px]">
        <div className="qualification-header mb-[25px]">
          <span className="block mb-[9px] text-primary text-xs font-extrabold tracking-[0.08em]">STEP 04 · APPLICABLE REQUIREMENTS</span>

          <h1>Applicable Requirements</h1>

          <p>
            Na základe predchádzajúcich krokov aplikácia identifikuje regulačné
            požiadavky relevantné pre posudzovanú zdravotnícku pomôcku.
          </p>
        </div>

        <div className="question-card p-[27px] border border-line rounded-[11px] bg-white shadow-panel max-[650px]:p-4">
          <div className="text-subtle text-xs font-extrabold tracking-widest">NEXT STAGE</div>

          <h2>Regulatory requirements</h2>

          <p className="mx-0 max-w-[780px] mt-2.5 mb-[19px] text-muted text-sm leading-[1.65]">
            Táto časť bude obsahovať automaticky identifikované požiadavky MDR,
            relevantné prílohy, klasifikačné pravidlá a ďalšie dokumenty
            potrebné pre pokračovanie certifikačného procesu.
          </p>

          <div className="legal-basis px-[13px] py-[11px] flex items-start gap-[11px] mb-5 border border-[#dceaf3] rounded-[7px] bg-[#f5fafd] max-[650px]:h-auto max-[650px]:flex-wrap">
            <span>Regulatory framework</span>

            <button
              className="secondary-button"
              onClick={() => router.push("/classification")}
            >
              ← Classification
            </button>

            <button
              className="primary-button"
              onClick={async () => {
                saveStageAndComplete("requirements", {
                  timestamp: new Date().toISOString(),
                });
                await new Promise((res) => setTimeout(res, 150));
                router.push("/risk-management");
              }}
            >
              Continue →
            </button>

            <button
              className="secondary-button"
              onClick={async () => {
                saveStageAndComplete("requirements", {
                  timestamp: new Date().toISOString(),
                });
                await new Promise((res) => setTimeout(res, 150));
                router.push("/project");
              }}
            >
              Finish stage
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
