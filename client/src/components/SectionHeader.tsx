import { cn } from "@/lib/utils";

export default function SectionHeader({
  eyebrow,
  title,
  description,
  right,
  className,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  right?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4 md:flex-row md:items-end md:justify-between",
        className,
      )}
    >
      <div className="max-w-2xl">
        {eyebrow && (
          <div className="text-xs font-extrabold uppercase tracking-[0.18em] text-primary/90">
            {eyebrow}
          </div>
        )}
        <h2 className="mt-2 font-display text-2xl font-extrabold leading-tight text-foreground md:text-3xl">
          {title}
        </h2>
        {description && (
          <p className="mt-2 text-sm text-muted-foreground md:text-base">
            {description}
          </p>
        )}
      </div>

      {right && <div className="flex items-center gap-2">{right}</div>}
    </div>
  );
}
