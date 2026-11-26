import type { ReactNode } from "react";

type PageHeaderProps = {
  children: ReactNode;
  className?: string;
};

export default function PageHeader({ children, className = "" }: PageHeaderProps) {
  return (
    <header className={`topbar flex items-center justify-between gap-4 flex-wrap mb-6 max-[650px]:items-start max-[650px]:flex-col max-[650px]:gap-[15px] max-[900px]:items-start ${className} `}>
      {children}
    </header>
  );
}
