"use client";

import { useRouter } from "next/navigation";

const navigation = [
  { id: "dashboard", label: "Dashboard", icon: "▦", href: "/" },
  { id: "projects", label: "Projects", icon: "＋", href: "/project" },
  { id: "workflow", label: "MDR Workflow", icon: "✓", href: "/qualification" },
  { id: "documents", label: "Documents", icon: "▤", href: "/documents" },
  { id: "sources", label: "Regulatory Sources", icon: "⚖", href: "/regulatory-sources" },
  { id: "log", label: "Compliance Log", icon: "◉", href: "/compliance-log" },
] as const;

type NavigationId = (typeof navigation)[number]["id"];

export default function Sidebar({ active }: { active: NavigationId }) {
  const router = useRouter();

  return (
    <aside className="sidebar px-4 py-6 fixed left-0 top-0 bottom-0 w-(--sidebar-width) z-30 overflow-y-auto flex flex-col justify-between bg-sidebar text-sidebar-text [border-right:1px_solid_#202c36] max-[900px]:px-(--page-gutter) max-[900px]:py-4 max-[900px]:static max-[900px]:w-full max-[900px]:[border-right:0] max-[900px]:[border-bottom:1px_solid_#202c36]">
      <div className="w-full">
        <div className="brand px-2 flex items-center gap-3 pt-1 pb-7">
          <div className="brand-icon w-10.5 h-10.5 flex items-center justify-center rounded-[9px] bg-primary text-white text-sm font-extrabold tracking-[0.04em] shrink-0">MDR</div>
          <div>
            <div className="brand-name text-white text-[1.0625rem] font-bold leading-[1.2]">MDR Navigator</div>
            <div className="brand-subtitle mt-1 text-sidebar-muted text-[0.8125rem] leading-[1.2]">Certification Platform</div>
          </div>
        </div>
        <nav className="flex flex-col gap-1 max-[900px]:flex max-[900px]:flex-row max-[900px]:overflow-x-auto max-[900px]:pb-1" aria-label="Main navigation">
          {navigation.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`nav-item px-3 py-[11px] w-full flex items-center gap-3 border-0 rounded-[7px] bg-transparent text-sidebar-muted text-left text-[0.9375rem] font-medium [transition:background_0.15s_ease,color_0.15s_ease] hover:bg-sidebar-light hover:text-white max-[900px]:w-auto max-[900px]:flex-[0_0_auto] max-[900px]:whitespace-nowrap max-[900px]:min-h-11 ${active === item.id ? "active" : ""} `}
              aria-current={active === item.id ? "page" : undefined}
              onClick={() => router.push(item.href)}
            >
              <span aria-hidden="true">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>
      </div>
      <div className="flex flex-col gap-4.5 max-[900px]:hidden">
        <div className="profile px-2 py-2.5 flex items-center gap-2.5 [border-top:1px_solid_#26313b]">
          <div className="w-8.5 h-8.5 flex items-center justify-center rounded-full bg-[#334454] text-white text-sm font-bold shrink-0">U</div>
          <div>
            <strong>User</strong>
            <span>Project Manager</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
