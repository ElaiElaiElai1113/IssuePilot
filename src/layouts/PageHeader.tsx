import type { ReactNode } from "react";

type PageHeaderProps = {
  eyebrow?: string;
  title: string;
  actions?: ReactNode;
};

export const PageHeader = ({ eyebrow, title, actions }: PageHeaderProps) => (
  <header className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
    <div>
      {eyebrow && (
        <p className="text-sm uppercase tracking-[0.3em] text-ink-600">
          {eyebrow}
        </p>
      )}
      <h2 className="mt-2 text-3xl font-semibold text-ink-900">{title}</h2>
    </div>

    {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
  </header>
);
