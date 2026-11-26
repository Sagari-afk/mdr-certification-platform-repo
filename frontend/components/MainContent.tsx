import type { ReactNode } from "react";

type MainContentProps = {
  children: ReactNode;
  className?: string;
};

export default function MainContent({ children, className = "" }: MainContentProps) {
  return (
    <main className={`main-content p-(--page-gutter) w-[calc(100%-var(--sidebar-width))] min-w-0 min-h-screen ml-(--sidebar-width) max-[900px]:w-full max-[900px]:ml-0 max-[900px]:min-h-auto ${className} `}>
      {children}
    </main>
  );
}
