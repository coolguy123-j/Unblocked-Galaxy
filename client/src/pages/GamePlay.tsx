import { useEffect, useMemo, useState } from "react";
import { Link, useRoute } from "wouter";
import {
  ArrowLeft,
  ExternalLink,
  Maximize2,
  Minimize2,
  Shield,
  AlertTriangle,
} from "lucide-react";

import Shell from "@/components/Shell";
import Seo from "@/components/Seo";
import { useGame } from "@/hooks/use-games";
import { cn } from "@/lib/utils";

function safeTitle(t?: string) {
  const s = (t ?? "").trim();
  return s ? s : "Game";
}

export default function GamePlay() {
  const [, params] = useRoute("/games/:slug");
  const slug = params?.slug;

  const { data: game, isLoading, error } = useGame(slug);

  const [fullscreen, setFullscreen] = useState(false);

  const gameUrl = useMemo(() => {
    const path = (game?.htmlPath ?? "").trim();
    if (path) return path;
    // Fallback convention
    return slug ? `/games/${slug}/index.html` : "";
  }, [game?.htmlPath, slug]);

  useEffect(() => {
    // reset when slug changes
    setFullscreen(false);
  }, [slug]);

  const title = game
    ? `${safeTitle(game.title)} — Play • Unblockedtopia`
    : "Play — Unblockedtopia";

  return (
    <Shell>
      <Seo
        title={title}
        description={
          game?.description
            ? `Play ${game.title}: ${game.description}`
            : "Play an unblocked HTML game in Unblockedtopia."
        }
      />

      <div className="space-y-5">
        <div className="glass-card neon-outline rounded-2xl p-4 md:p-5">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href="/games"
                  data-testid="play-back"
                  className="inline-flex items-center gap-2 rounded-xl border border-border/70 bg-muted/20 px-3 py-2 text-sm font-extrabold text-foreground/90 transition-all duration-300 hover:border-primary/25 hover:bg-primary/10 hover:text-foreground focus-ring"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back
                </Link>

                <Link
                  href="/admin"
                  data-testid="play-admin"
                  className="inline-flex items-center gap-2 rounded-xl border border-border/70 bg-muted/20 px-3 py-2 text-sm font-extrabold text-foreground/90 transition-all duration-300 hover:border-secondary/25 hover:bg-secondary/10 hover:text-foreground focus-ring"
                >
                  <Shield className="h-4 w-4 text-secondary" />
                  Admin
                </Link>
              </div>

              <h1 className="mt-3 line-clamp-1 font-display text-2xl font-extrabold md:text-3xl">
                {isLoading ? "Loading…" : game ? game.title : "Unknown game"}
              </h1>

              <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                {isLoading
                  ? "Initializing the portal…"
                  : game?.description || "No description for this game yet."}
              </p>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <a
                href={gameUrl}
                target="_blank"
                rel="noreferrer"
                data-testid="play-open-new"
                className="btn-neon focus-ring inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-extrabold text-foreground"
              >
                Open in new tab
                <ExternalLink className="h-4 w-4" />
              </a>

              <button
                type="button"
                data-testid="play-toggle-fullscreen"
                onClick={() => setFullscreen((v) => !v)}
                className={cn(
                  "inline-flex items-center justify-center gap-2 rounded-xl border border-border/70 bg-muted/20 px-4 py-2 text-sm font-extrabold text-foreground/90 transition-all duration-300",
                  "hover:border-primary/25 hover:bg-primary/10 hover:text-foreground focus-ring",
                )}
              >
                {fullscreen ? (
                  <>
                    <Minimize2 className="h-4 w-4 text-primary" />
                    Exit focus
                  </>
                ) : (
                  <>
                    <Maximize2 className="h-4 w-4 text-primary" />
                    Focus mode
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {error ? (
          <div className="glass-card rounded-2xl p-6">
            <div className="flex items-start gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-2xl border border-destructive/30 bg-destructive/10">
                <AlertTriangle className="h-5 w-5 text-destructive" />
              </div>
              <div>
                <div className="font-display text-xl font-extrabold">
                  Failed to load game
                </div>
                <div className="mt-1 text-sm text-muted-foreground">
                  {String((error as Error)?.message ?? "Unknown error")}
                </div>
                <div className="mt-4 text-xs text-muted-foreground">
                  Ensure the HTML file exists at{" "}
                  <span className="font-mono text-foreground/90">{gameUrl}</span>
                  .
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div
            className={cn(
              "glass-card neon-glow overflow-hidden rounded-3xl border border-border/70",
              fullscreen ? "p-0" : "p-3 md:p-4",
            )}
          >
            <div
              className={cn(
                "relative w-full overflow-hidden rounded-2xl border border-border/60 bg-black/30",
                fullscreen
                  ? "h-[78vh] md:h-[82vh]"
                  : "h-[66vh] md:h-[72vh]",
              )}
            >
              {/* sandbox is intentionally permissive for local HTML games */}
              <iframe
                title={safeTitle(game?.title)}
                data-testid="play-iframe"
                src={gameUrl}
                className="h-full w-full"
                sandbox="allow-forms allow-modals allow-pointer-lock allow-popups allow-same-origin allow-scripts"
                allow="fullscreen; autoplay; gamepad"
              />

              <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/60 to-transparent opacity-60" />
            </div>

            <div className={cn("px-2 pb-2 pt-3", fullscreen && "hidden")}>
              <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                <div className="text-xs text-muted-foreground">
                  Embed path:{" "}
                  <span className="font-mono text-foreground/90">{gameUrl}</span>
                </div>
                <div className="text-xs text-muted-foreground">
                  If the game doesn’t load, check the file exists in{" "}
                  <span className="font-mono text-foreground/90">
                    client/public
                  </span>
                  .
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </Shell>
  );
}
