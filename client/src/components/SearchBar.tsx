import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useMemo } from "react";

export default function SearchBar({
  value,
  onChange,
  placeholder = "Search games…",
  testId,
}: {
  value: string;
  onChange: (next: string) => void;
  placeholder?: string;
  testId: string;
}) {
  const hasValue = useMemo(() => value.trim().length > 0, [value]);

  return (
    <div className="relative">
      <div className="pointer-events-none absolute inset-y-0 left-3 flex items-center">
        <Search className="h-4 w-4 text-muted-foreground" />
      </div>

      <input
        data-testid={testId}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        type="search"
        className={cn(
          "w-full rounded-2xl border-2 border-border/70 bg-background/35 px-10 py-3 text-sm font-semibold text-foreground placeholder:text-muted-foreground/80",
          "backdrop-blur-md shadow-[0_18px_60px_rgba(0,0,0,0.45)]",
          "transition-all duration-200 focus:border-primary/55 focus:ring-4 focus:ring-ring/15 focus:outline-none",
        )}
      />

      <button
        type="button"
        data-testid={`${testId}-clear`}
        onClick={() => onChange("")}
        disabled={!hasValue}
        className={cn(
          "absolute inset-y-0 right-2 my-auto grid h-9 w-9 place-items-center rounded-xl border border-border/70 bg-muted/10 text-muted-foreground transition-all duration-200",
          "hover:bg-primary/10 hover:text-foreground hover:border-primary/25",
          "disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-muted/10 disabled:hover:text-muted-foreground",
          "focus-ring",
        )}
        aria-label="Clear search"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
