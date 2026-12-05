import type { ReactNode } from "react";

type EmptyStateProps = {
  /** Готовий елемент іконки, напр. <FolderOffIcon className="size-8" /> */
  icon: ReactNode;
  title: string;
  description?: string;
  /** Опційна primary-дія */
  action?: ReactNode;
};

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-3 px-4 py-8 text-center">
      <span className="flex size-bar items-center justify-center rounded-pill bg-mint text-primary">{icon}</span>
      <h2 className="text-h2">{title}</h2>
      {description ? <p className="max-w-study text-text-muted">{description}</p> : null}
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  );
}
