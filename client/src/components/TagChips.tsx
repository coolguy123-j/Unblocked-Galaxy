import { Tag } from "lucide-react";
import { cn } from "@/lib/utils";

export default function TagChips({
  tags,
  active,
  onPick,
  testIdPrefix,
}: {
  tags: string[];
  active: string;
  onPick: (tag: string) => void;
  testIdPrefix: string;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        data-testid={`${testIdPrefix}-all`}
        onClick={() => onPick("")}
        className={cn(
          "inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-extrabold transition-all duration-200",
          active === ""
            ? "border-primary/35 bg-primary/12 text-foreground shadow-[0_0_0_4px_hsl(var(--primary)/0.10)]"
            : "border-border/70 bg-muted/15 text-muted-foreground hover:border-primary/25 hover:bg-primary/10 hover:text-foreground",
          "focus-ring",
        )}
      >
        <Tag className="h-3.5 w-3.5" />
        All
      </button>

      {tags.map((t) => (
        <button
          key={t}
          type="button"
          data-testid={`${testIdPrefix}-${t}`}
          onClick={() => onPick(t)}
          className={cn(
            "inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-extrabold transition-all duration-200",
            active === t
              ? "border-secondary/35 bg-secondary/12 text-foreground shadow-[0_0_0_4px_hsl(var(--secondary)/0.10)]"
              : "border-border/70 bg-muted/15 text-muted-foreground hover:border-secondary/25 hover:bg-secondary/10 hover:text-foreground",
            "focus-ring",
          )}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-primary to-secondary opacity-90" />
          {t}
        </button>
      ))}
    </div>
  );
}
