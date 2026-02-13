import { Link } from "wouter";
import { ArrowRight, Zap, Sparkles, Shield, Telescope } from "lucide-react";
import { useMemo, useState } from "react";
import Shell from "@/components/Shell";
import Seo from "@/components/Seo";
import SectionHeader from "@/components/SectionHeader";
import SearchBar from "@/components/SearchBar";
import GameCard from "@/components/GameCard";
import { useGames } from "@/hooks/use-games";
import type { Game } from "@shared/schema";
import { cn } from "@/lib/utils";

function pickFeatured(games: Game[]) {
  // Prefer games with cover images, then by title
  const sorted = [...games].sort((a, b) => {
    const ac = (a.coverImageUrl || "").trim() ? 1 : 0;
    const bc = (b.coverImageUrl || "").trim() ? 1 : 0;
    if (ac !== bc) return bc - ac;
    return a.title.localeCompare(b.title);
  });
  return sorted.slice(0, 3);
}

export default function Home() {
  const [q, setQ] = useState("");
  const { data, isLoading, error } = useGames({ q });

  const featured = useMemo(() => pickFeatured(data ?? []), [data]);

  return (
    <Shell>
      <Seo
        title="Unblockedtopia — Neon Galaxy Game Hub"
        description="Browse and play unblocked HTML games in a space-neon gaming hub. Add your own games in the admin panel."
      />

      <section className="float-in">
        <div className="glass-card neon-outline relative overflow-hidden rounded-3xl p-6 md:p-10">
          <div className="pointer-events-none absolute inset-0 opacity-70 [background:radial-gradient(1000px_420px_at_10%_20%,hsl(var(--primary)/0.20),transparent_60%),radial-gradient(920px_420px_at_80%_10%,hsl(var(--secondary)/0.18),transparent_55%),radial-gradient(900px_420px_at_55%_95%,hsl(var(--accent)/0.14),transparent_60%)]" />

          <div className="relative grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-muted/20 px-3 py-1 text-xs font-extrabold uppercase tracking-[0.2em] text-muted-foreground">
                <Zap className="h-3.5 w-3.5 text-primary" />
                Instant play • HTML embeds • Neon galaxy
              </div>

              <h1 className="mt-4 font-display text-4xl font-extrabold leading-[0.95] tracking-tight text-foreground md:text-6xl">
                A <span className="text-neon">wide universe</span> of games.
              </h1>

              <p className="mt-4 max-w-xl text-sm text-muted-foreground md:text-base">
                Unblockedtopia is your space-station arcade: browse by tag, hit
                play, and launch instantly. Add your own HTML games with a single
                path.
              </p>

              <div className="mt-6 grid grid-cols-1 gap-3 md:max-w-xl md:grid-cols-2">
                <Link
                  href="/games"
                  data-testid="home-cta-browse"
                  className={cn(
                    "btn-neon focus-ring inline-flex items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-extrabold text-foreground",
                  )}
                >
                  Browse games
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <Link
                  href="/admin"
                  data-testid="home-cta-admin"
                  className={cn(
                    "inline-flex items-center justify-center gap-2 rounded-2xl border border-border/70 bg-muted/20 px-5 py-3 text-sm font-extrabold text-foreground/90 transition-all duration-300",
                    "hover:border-secondary/25 hover:bg-secondary/10 hover:text-foreground",
                    "focus-ring",
                  )}
                >
                  Open Admin
                  <Shield className="h-4 w-4 text-secondary" />
                </Link>
              </div>

              <div className="mt-6">
                <SearchBar
                  testId="home-search"
                  value={q}
                  onChange={setQ}
                  placeholder="Search: 'slope', 'retro', 'puzzle'…"
                />
                <div className="mt-2 text-xs text-muted-foreground">
                  Searching your library via <span className="font-mono">/api/games</span>.
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="grid gap-3">
                <div className="glass-card rounded-2xl p-4">
                  <div className="flex items-start gap-3">
                    <div className="grid h-10 w-10 place-items-center rounded-2xl border border-primary/25 bg-primary/10">
                      <Sparkles className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <div className="font-display text-lg font-extrabold">
                        Drop-in HTML games
                      </div>
                      <div className="mt-1 text-sm text-muted-foreground">
                        Put files under{" "}
                        <span className="font-mono text-foreground/90">
                          public/games/&lt;slug&gt;/index.html
                        </span>{" "}
                        and set the path in Admin.
                      </div>
                    </div>
                  </div>
                </div>

                <div className="glass-card rounded-2xl p-4">
                  <div className="flex items-start gap-3">
                    <div className="grid h-10 w-10 place-items-center rounded-2xl border border-secondary/25 bg-secondary/10">
                      <Telescope className="h-5 w-5 text-secondary" />
                    </div>
                    <div>
                      <div className="font-display text-lg font-extrabold">
                        Discover by tags
                      </div>
                      <div className="mt-1 text-sm text-muted-foreground">
                        Filter with neon chips and keep your favorites rotating
                        in the featured section.
                      </div>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-border/60 bg-muted/10 p-4">
                  <div className="text-xs font-extrabold uppercase tracking-[0.2em] text-muted-foreground">
                    Status
                  </div>
                  <div className="mt-1 text-sm text-foreground">
                    {isLoading
                      ? "Scanning the galaxy…"
                      : error
                        ? "Hyperdrive offline (API error)."
                        : `${(data ?? []).length} games in your library.`}
                  </div>
                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted/30">
                    <div
                      className={cn(
                        "h-full w-2/3 rounded-full bg-gradient-to-r from-primary via-secondary to-accent opacity-90",
                        isLoading && "animate-pulse",
                      )}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-10 fade-in">
        <SectionHeader
          eyebrow="Featured"
          title="Top picks for warp-speed fun"
          description="Hand-picked from your library. Add covers/tags in Admin to make this pop."
          right={
            <Link
              href="/games"
              data-testid="home-featured-all"
              className="inline-flex items-center gap-2 rounded-xl border border-border/70 bg-muted/20 px-4 py-2 text-sm font-extrabold text-foreground/90 transition-all duration-300 hover:border-primary/25 hover:bg-primary/10 hover:text-foreground focus-ring"
            >
              View all
              <ArrowRight className="h-4 w-4" />
            </Link>
          }
        />

        {isLoading ? (
          <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className={cn(
                  "glass-card rounded-2xl p-4",
                  "animate-pulse",
                )}
              >
                <div className="aspect-[16/10] w-full rounded-2xl bg-muted/30" />
                <div className="mt-4 h-4 w-2/3 rounded bg-muted/30" />
                <div className="mt-2 h-3 w-full rounded bg-muted/20" />
                <div className="mt-2 h-3 w-5/6 rounded bg-muted/20" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="mt-6 glass-card rounded-2xl p-6">
            <div className="font-display text-xl font-extrabold">
              Couldn’t load featured games
            </div>
            <div className="mt-2 text-sm text-muted-foreground">
              {String((error as Error)?.message ?? "Unknown error")}
            </div>
          </div>
        ) : featured.length === 0 ? (
          <div className="mt-6 glass-card rounded-2xl p-6">
            <div className="font-display text-xl font-extrabold">
              No games yet
            </div>
            <div className="mt-2 text-sm text-muted-foreground">
              Add your first game in Admin, then come back here for instant play.
            </div>
            <div className="mt-5">
              <Link
                href="/admin"
                data-testid="home-empty-admin"
                className="btn-neon focus-ring inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-extrabold text-foreground"
              >
                Open Admin
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
            {featured.map((g, idx) => (
              <div
                key={g.id}
                className={cn("float-in", idx === 0 && "stagger-1", idx === 1 && "stagger-2", idx === 2 && "stagger-3")}
              >
                <GameCard game={g} variant="featured" />
              </div>
            ))}
          </div>
        )}
      </section>
    </Shell>
  );
}
