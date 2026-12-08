import type { ReactNode } from "react";

type PageHeaderProps = {
  title: string;
  description?: string;
  /** Праворуч від заголовка: Badge, quiet-кнопка «Вийти» тощо */
  actions?: ReactNode;
};

export function PageHeader({ title, description, actions }: PageHeaderProps) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-h1">{title}</h1>
        {description ? <p className="mt-2 text-text-muted">{description}</p> : null}
      </div>
      {actions ? <div className="flex min-w-0 flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}