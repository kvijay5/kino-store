import Link from "next/link";
import { Button, buttonClasses } from "@/components/ui/Button";

export interface EmptyStateProps {
  frameCode?: string;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  actionHref?: string;
}

export function EmptyState({
  frameCode = "FRAME 00 / EMPTY",
  title,
  description,
  actionLabel,
  onAction,
  actionHref,
}: EmptyStateProps) {
  return (
    <div className="kino-print-card px-6 py-12 text-center flex flex-col items-center justify-center gap-4">
      <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-kino-pink-ink bg-kino-pink-bg border border-[#141210] rounded-full px-3 py-1">
        {frameCode}
      </span>

      <div className="space-y-2 max-w-md">
        <h2 className="kino-display text-2xl sm:text-3xl text-kino-text leading-tight">
          {title}
        </h2>
        <p className="text-sm text-kino-muted leading-relaxed">{description}</p>
      </div>

      {actionLabel && onAction ? (
        <div className="pt-2">
          <Button variant="primary" onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      ) : null}

      {actionLabel && !onAction && actionHref ? (
        <div className="pt-2">
          <Link href={actionHref} className={buttonClasses({ variant: "primary" })}>
            {actionLabel}
          </Link>
        </div>
      ) : null}
    </div>
  );
}
