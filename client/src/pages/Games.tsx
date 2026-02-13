import { useMemo, useState } from "react";
import { Link } from "wouter";
import { ArrowRight, Flame, Sparkles } from "lucide-react";
import Shell from "@/components/Shell";
import Seo from "@/components/Seo";
import SectionHeader from "@/components/SectionHeader";
import SearchBar from "@/components/SearchBar";
import TagChips from "@/components/TagChips";
import GameCard from "@/components/GameCard";
import { useGames } from "@/hooks/use-games";
import type { Game } from "@shared/schema";
import { cn } from "@/lib/utils";

function extractTags(games: Game[]) {
  const set = new Set<string>();
  games.forEach((g) => {
    (g.tags ?? "")
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean)
      .forEach((t) => set.add(t));
  });
  return Array.from(set).sort((a, b) => a.localeCompare(b)).slice(0, 10);
}

export default function Games() {
  const [q, setQ] = useState("");
  const [tag, setTag] = useState("");

  const { data, isLoading, error } = useGames({ q, tag });

  const tags = useMemo(() => extractTags(data ?? []), [data]);

  return (
    <Shell>
      <Seo
        title="Games — Unblockedtopia"
        description="Browse all games in Unblockedtopia. Search, filter by tags, and launch instantly."
      />

      <div className="space-y-6">
        <SectionHeader
          eyebrow="Library"
          title="Browse the galaxy"
          description="Search by name, then filter by tags. Every game launches via a static HTML embed."
          right={
            <Link
              href="/discover"
              data-testid="games-to-discover"
              className="inline-flex items-center gap-2 rounded-xl border border-border/70 bg-muted/20 px-4 py-2 text-sm font-extrabold text-foreground/90 transition-all duration-300 hover:border-secondary/25 hover:bg-secondary/10 hover:text-foreground focus-ring"
            >
              <Sparkles className="h-4 w-4 text-secondary" />
              Discover
              <ArrowRight className="h-4 w-4" />
            </Link>
          }
        />

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <SearchBar
              testId="games-search"
              value={q}
              onChange={setQ}
              placeholder="Search games…"
            />
            <div className="mt-3 glass-card rounded-2xl p-4">
              <div className="flex items-start gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-2xl border border-primary/25 bg-primary/10">
                  <Flame className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <div className="font-display text-lg font-extrabold">
                    Pro tip
                  </div>
                  <div className="mt-1 text-sm text-muted-foreground">
                    Keep your slugs consistent with folder names. Example:{" "}
                    <span className="font-mono text-foreground/90">
                      /games/slope/index.html
                    </span>
                    .
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="glass-card rounded-2xl p-4">
              <div className="text-xs font-extrabold uppercase tracking-[0.18em] text-muted-foreground">
                Tags
              </div>
              <div className="mt-3">
                <TagChips
                  tags={tags}
                  active={tag}
                  onPick={(t) => setTag(t)}
                  testIdPrefix="games-tag"
                />
              </div>
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 9 }).map((_, i) => (
              <div
                key={i}
                className={cn("glass-card rounded-2xl p-4 animate-pulse")}
              >
                <div className="aspect-[16/10] w-full rounded-2xl bg-muted/30" />
                <div className="mt-4 h-4 w-2/3 rounded bg-muted/30" />
                <div className="mt-2 h-3 w-full rounded bg-muted/20" />
                <div className="mt-2 h-3 w-5/6 rounded bg-muted/20" />
                <div className="mt-3 h-8 w-24 rounded-xl bg-muted/25" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="glass-card rounded-2xl p-6">
            <div className="font-display text-xl font-extrabold">
              Couldn’t load games
            </div>
            <div className="mt-2 text-sm text-muted-foreground">
              {String((error as Error)?.message ?? "Unknown error")}
            </div>
            <div className="mt-5">
              <Link
                href="/admin"
                data-testid="games-error-admin"
                className="btn-neon focus-ring inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-extrabold text-foreground"
              >
                Open Admin
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        ) : (data ?? []).length === 0 ? (
          <div className="glass-card rounded-2xl p-6">
            <div className="font-display text-xl font-extrabold">
              No matches
            </div>
            <div className="mt-2 text-sm text-muted-foreground">
              Try a different search, clear filters, or add new games.
            </div>
            <div className="mt-5 flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                data-testid="games-empty-clear"
                onClick={() => {
                  setQ("");
                  setTag("");
                }}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-border/70 bg-muted/20 px-4 py-2 text-sm font-extrabold text-foreground/90 transition-all duration-300 hover:border-primary/25 hover:bg-primary/10 hover:text-foreground focus-ring"
              >
                Clear filters
              </button>
              <Link
                href="/admin"
                data-testid="games-empty-admin"
                className="btn-neon focus-ring inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-extrabold text-foreground"
              >
                Add a game
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {(data ?? []).map((g, idx) => (
              <div
                key={g.id}
                className={cn(
                  "float-in",
                  idx % 6 === 0 && "stagger-1",
                  idx % 6 === 1 && "stagger-2",
                  idx % 6 === 2 && "stagger-3",
                  idx % 6 === 3 && "stagger-4",
                  idx % 6 === 4 && "stagger-5",
                )}
              >
                <GameCard game={g} />
              </div>
            ))}
          </div>
        )}
      </div>
    </Shell>
  );
}
