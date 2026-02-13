import { ImageOff } from "lucide-react";
import { cn } from "@/lib/utils";

export default function GameCover({
  title,
  coverImageUrl,
  className,
}: {
  title: string;
  coverImageUrl?: string | null;
  className?: string;
}) {
  const url = (coverImageUrl || "").trim();

  if (!url) {
    return (
      <div
        className={cn(
          "relative grid aspect-[16/10] w-full place-items-center overflow-hidden rounded-2xl border border-border/70 bg-gradient-to-br from-muted/40 via-card/40 to-muted/20",
          className,
        )}
      >
        <div className="pointer-events-none absolute inset-0 opacity-70 [background:radial-gradient(800px_220px_at_40%_20%,hsl(var(--primary)/0.18),transparent_55%),radial-gradient(700px_260px_at_70%_80%,hsl(var(--secondary)/0.14),transparent_55%)]" />
        <div className="relative flex items-center gap-2 rounded-xl border border-border/60 bg-background/30 px-3 py-2 text-xs font-semibold text-muted-foreground backdrop-blur">
          <ImageOff className="h-4 w-4" />
          No cover
        </div>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 p-3">
          <div className="line-clamp-1 font-display text-sm font-bold text-foreground/90">
            {title}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-border/70 bg-muted/30",
        className,
      )}
    >
      <img
        src={url}
        alt={`${title} cover`}
        className="h-full w-full object-cover"
        loading="lazy"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background/70 via-background/10 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 p-3">
        <div className="line-clamp-1 font-display text-sm font-extrabold text-foreground">
          {title}
        </div>
      </div>
    </div>
  );
}
