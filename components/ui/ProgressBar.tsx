import { cx } from "@/lib/cx";

type ProgressBarProps = {
  value: number;
  max: number;
  /** Доступна назва (текстове «7 / N» показує викликач поруч) */
  label: string;
  className?: string;
};

export function ProgressBar({ value, max, label, className }: ProgressBarProps) {
  const safeMax = max > 0 ? max : 1;
  const clamped = Math.min(Math.max(value, 0), safeMax);
  const percent = (clamped / safeMax) * 100;

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={safeMax}
      aria-valuenow={clamped}
      className={cx("h-2 w-full overflow-hidden rounded-pill bg-mint", className)}
    >
      <div className="h-full rounded-pill bg-primary" style={{ width: `${percent}%` }} />
    </div>
  );
}
