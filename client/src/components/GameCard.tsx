import { Link } from "wouter";
import { Tag, Play } from "lucide-react";
import type { Game } from "@shared/schema";
import { cn } from "@/lib/utils";
import GameCover from "@/components/GameCover";

function splitTags(tagsRaw: string) {
  return tagsRaw
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean)
    .slice(0, 3);
}

export default function GameCard({
  game,
  variant = "grid",
}: {
  game: Game;
  variant?: "grid" | "featured";
}) {
  const tags = splitTags(game.tags ?? "");
  const isFeatured = variant === "featured";

  return (
    <div
      className={cn(
        "group glass-card relative overflow-hidden rounded-2xl transition-all duration-300",
        "hover:-translate-y-0.5 hover:shadow-[0_26px_90px_rgba(0,0,0,0.62)]",
      )}
    >
      <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100 [background:radial-gradient(900px_260px_at_30%_10%,hsl(var(--primary)/0.14),transparent_55%),radial-gradient(900px_260px_at_75%_90%,hsl(var(--secondary)/0.12),transparent_55%)]" />

      <div className={cn("p-4", isFeatured && "p-5 md:p-6")}>
        <GameCover
          title={game.title}
          coverImageUrl={game.coverImageUrl}
          className={cn(isFeatured && "md:aspect-[16/9]")}
        />

        <div className={cn("mt-4", isFeatured && "mt-5")}>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3
                className={cn(
                  "font-display text-lg font-extrabold leading-tight text-foreground",
                  isFeatured && "text-xl md:text-2xl",
                )}
              >
                {game.title}
              </h3>
              <p
                className={cn(
                  "mt-1 line-clamp-2 text-sm text-muted-foreground",
                  isFeatured && "text-sm md:text-base",
                )}
              >
                {game.description || "No description yet. Add one in Admin."}
              </p>
            </div>

            <Link
              href={`/games/${game.slug}`}
              data-testid={`gamecard-play-${game.slug}`}
              className={cn(
                "btn-neon focus-ring inline-flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-sm font-extrabold text-foreground",
                "group/play",
              )}
            >
              <Play className="h-4 w-4 transition-transform duration-300 group-hover/play:translate-x-0.5" />
              Play
            </Link>
          </div>

          {tags.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {tags.map((t) => (
                <span
                  key={t}
                  className="inline-flex items-center gap-1 rounded-full border border-border/70 bg-muted/20 px-2.5 py-1 text-xs font-semibold text-muted-foreground transition-colors duration-300 group-hover:border-primary/20 group-hover:text-foreground"
                >
                  <Tag className="h-3.5 w-3.5 opacity-80" />
                  {t}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent opacity-40" />
    </div>
  );
}
