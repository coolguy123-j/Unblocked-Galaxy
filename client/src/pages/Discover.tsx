import { useMemo, useState } from "react";
import { Link } from "wouter";
import {
  ArrowRight,
  Compass,
  Hash,
  Sparkles,
  TrendingUp,
} from "lucide-react";

import Shell from "@/components/Shell";
import Seo from "@/components/Seo";
import SectionHeader from "@/components/SectionHeader";
import SearchBar from "@/components/SearchBar";
import TagChips from "@/components/TagChips";
import GameCard from "@/components/GameCard";
import { useGames } from "@/hooks/use-games";
import type { Game } from "@shared/schema";
import { cn } from "@/lib/utils";

function computeTagStats(games: Game[]) {
  const map = new Map<string, number>();
  games.forEach((g) => {
    (g.tags ?? "")
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean)
      .forEach((t) => map.set(t, (map.get(t) ?? 0) + 1));
  });
  const entries = Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
  return entries;
}

export default function Discover() {
  // Load full library once, then do client-side discovery
  const { data, isLoading, error } = useGames();
  const [q, setQ] = useState("");
  const [tag, setTag] = useState("");

  const tagStats = useMemo(() => computeTagStats(data ?? []), [data]);
  const topTags = useMemo(() => tagStats.slice(0, 8).map(([t]) => t), [tagStats]);

  const filtered = useMemo(() => {
    const games = data ?? [];
    const qn = q.trim().toLowerCase();
    return games
      .filter((g) => {
        if (!qn) return true;
        return (
          g.title.toLowerCase().includes(qn) ||
          (g.description ?? "").toLowerCase().includes(qn) ||
          (g.tags ?? "").toLowerCase().includes(qn)
        );
      })
      .filter((g) => {
        if (!tag) return true;
        return (g.tags ?? "")
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean)
          .includes(tag);
      })
      .sort((a, b) => a.title.localeCompare(b.title));
  }, [data, q, tag]);

  return (
    <Shell>
      <Seo
        title="Discover — Unblockedtopia"
        description="Discover trending tags and explore your game library with neon filters."
      />

      <div className="space-y-6">
        <SectionHeader
          eyebrow="Discover"
          title="Find your next obsession"
          description="Trending tags, smart filtering, and a quick jump into play."
          right={
            <Link
              href="/games"
              data-testid="discover-to-games"
              className="inline-flex items-center gap-2 rounded-xl border border-border/70 bg-muted/20 px-4 py-2 text-sm font-extrabold text-foreground/90 transition-all duration-300 hover:border-primary/25 hover:bg-primary/10 hover:text-foreground focus-ring"
            >
              <Compass className="h-4 w-4 text-primary" />
              Browse library
              <ArrowRight className="h-4 w-4" />
            </Link>
          }
        />

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SearchBar
              testId="discover-search"
              value={q}
              onChange={setQ}
              placeholder="Search across title, description, tags…"
            />

            <div className="mt-4 glass-card rounded-2xl p-4">
              <div className="flex items-start gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-2xl border border-accent/25 bg-accent/10">
                  <TrendingUp className="h-5 w-5 text-accent" />
                </div>
                <div>
                  <div className="font-display text-lg font-extrabold">
                    Trending tags
                  </div>
                  <div className="mt-1 text-sm text-muted-foreground">
                    Based on your library’s tag frequency. Add tags in Admin to
                    power discovery.
                  </div>
                </div>
              </div>

              {isLoading ? (
                <div className="mt-4 space-y-2">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="h-9 w-full rounded-xl bg-muted/25 animate-pulse" />
                  ))}
                </div>
              ) : error ? (
                <div className="mt-4 text-sm text-muted-foreground">
                  Couldn’t load tags.
                </div>
              ) : tagStats.length === 0 ? (
                <div className="mt-4 text-sm text-muted-foreground">
                  No tags found yet. Add tags like <span className="font-mono text-foreground/90">arcade</span>,{" "}
                  <span className="font-mono text-foreground/90">puzzle</span>,{" "}
                  <span className="font-mono text-foreground/90">sports</span>.
                </div>
              ) : (
                <div className="mt-4 space-y-2">
                  {tagStats.slice(0, 6).map(([t, count]) => (
                    <button
                      key={t}
                      type="button"
                      data-testid={`discover-trending-${t}`}
                      onClick={() => setTag(t)}
                      className={cn(
                        "w-full rounded-2xl border border-border/70 bg-muted/15 px-3 py-2 text-left transition-all duration-300",
                        "hover:border-accent/25 hover:bg-accent/10 focus-ring",
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Hash className="h-4 w-4 text-accent" />
                          <span className="text-sm font-extrabold text-foreground">
                            {t}
                          </span>
                        </div>
                        <span className="text-xs font-extrabold text-muted-foreground">
                          {count}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="glass-card rounded-2xl p-4">
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div>
                  <div className="text-xs font-extrabold uppercase tracking-[0.18em] text-muted-foreground">
                    Filter
                  </div>
                  <div className="mt-1 font-display text-lg font-extrabold">
                    Tag filters
                  </div>
                </div>
                <button
                  type="button"
                  data-testid="discover-clear-filters"
                  onClick={() => {
                    setTag("");
                    setQ("");
                  }}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-border/70 bg-muted/20 px-3 py-2 text-sm font-extrabold text-foreground/90 transition-all duration-300 hover:border-secondary/25 hover:bg-secondary/10 hover:text-foreground focus-ring"
                >
                  <Sparkles className="h-4 w-4 text-secondary" />
                  Clear
                </button>
              </div>

              <div className="mt-3">
                <TagChips
                  tags={topTags}
                  active={tag}
                  onPick={setTag}
                  testIdPrefix="discover-tag"
                />
              </div>

              <div className="mt-3 text-xs text-muted-foreground">
                Showing{" "}
                <span className="font-extrabold text-foreground">
                  {filtered.length}
                </span>{" "}
                games.
              </div>
            </div>

            <div className="mt-4">
              {isLoading ? (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="glass-card rounded-2xl p-4 animate-pulse">
                      <div className="aspect-[16/10] rounded-2xl bg-muted/30" />
                      <div className="mt-4 h-4 w-2/3 rounded bg-muted/30" />
                      <div className="mt-2 h-3 w-full rounded bg-muted/20" />
                    </div>
                  ))}
                </div>
              ) : error ? (
                <div className="glass-card rounded-2xl p-6">
                  <div className="font-display text-xl font-extrabold">
                    Couldn’t load discovery
                  </div>
                  <div className="mt-2 text-sm text-muted-foreground">
                    {String((error as Error)?.message ?? "Unknown error")}
                  </div>
                </div>
              ) : filtered.length === 0 ? (
                <div className="glass-card rounded-2xl p-6">
                  <div className="font-display text-xl font-extrabold">
                    Nothing found
                  </div>
                  <div className="mt-2 text-sm text-muted-foreground">
                    Try a different search or pick another tag.
                  </div>
                  <div className="mt-5">
                    <Link
                      href="/admin"
                      data-testid="discover-empty-admin"
                      className="btn-neon focus-ring inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-extrabold text-foreground"
                    >
                      Add more games
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {filtered.slice(0, 10).map((g, idx) => (
                    <div
                      key={g.id}
                      className={cn("float-in", idx % 5 === 0 && "stagger-1", idx % 5 === 1 && "stagger-2", idx % 5 === 2 && "stagger-3")}
                    >
                      <GameCard game={g} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Shell>
  );
}
