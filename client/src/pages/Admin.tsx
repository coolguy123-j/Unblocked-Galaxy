import { useMemo, useState } from "react";
import { Link } from "wouter";
import {
  Plus,
  Pencil,
  Trash2,
  ArrowRight,
  Shield,
  Sparkles,
  Copy,
  ExternalLink,
} from "lucide-react";

import Shell from "@/components/Shell";
import Seo from "@/components/Seo";
import SectionHeader from "@/components/SectionHeader";
import SearchBar from "@/components/SearchBar";
import ConfirmDialog from "@/components/ConfirmDialog";
import GameFormDialog from "@/components/GameFormDialog";
import GameCover from "@/components/GameCover";

import { useToast } from "@/hooks/use-toast";
import {
  useCreateGame,
  useDeleteGame,
  useGames,
  useUpdateGame,
} from "@/hooks/use-games";

import type {
  Game,
  CreateGameRequest,
  UpdateGameRequest,
} from "@shared/schema";
import { cn } from "@/lib/utils";

function normalize(s: string) {
  return s.trim().toLowerCase();
}

export default function Admin() {
  const { toast } = useToast();

  const [q, setQ] = useState("");
  const { data, isLoading, error } = useGames({ q });

  const create = useCreateGame();
  const update = useUpdateGame();
  const del = useDeleteGame();

  const [createOpen, setCreateOpen] = useState(false);
  const [editGame, setEditGame] = useState<Game | null>(null);
  const editOpen = Boolean(editGame);

  const [deleteGame, setDeleteGame] = useState<Game | null>(null);
  const deleteOpen = Boolean(deleteGame);

  const filtered = useMemo(() => {
    const games = data ?? [];
    const qn = normalize(q);
    if (!qn) return games;
    return games.filter((g) => {
      return (
        normalize(g.title).includes(qn) ||
        normalize(g.slug).includes(qn) ||
        normalize(g.tags ?? "").includes(qn)
      );
    });
  }, [data, q]);

  async function copyToClipboard(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      toast({ title: "Copied", description: text });
    } catch {
      toast({
        title: "Copy failed",
        description: "Your browser blocked clipboard access.",
        variant: "destructive",
      });
    }
  }

  return (
    <Shell>
      <Seo
        title="Admin — Unblockedtopia"
        description="Add, edit, and remove games. Manage slugs, paths, tags, and cover images."
      />

      <div className="space-y-6">
        <SectionHeader
          eyebrow="Admin"
          title="Command deck"
          description="Create games, update metadata, and wire up playable HTML paths."
          right={
            <button
              type="button"
              data-testid="admin-open-create"
              onClick={() => setCreateOpen(true)}
              className="btn-neon focus-ring inline-flex items-center gap-2 rounded-2xl px-4 py-2 text-sm font-extrabold text-foreground"
            >
              <Plus className="h-4 w-4" />
              Add game
            </button>
          }
        />

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <SearchBar
              testId="admin-search"
              value={q}
              onChange={setQ}
              placeholder="Search by title, slug, tags…"
            />

            <div className="mt-4 glass-card rounded-2xl p-4">
              <div className="flex items-start gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-2xl border border-secondary/25 bg-secondary/10">
                  <Shield className="h-5 w-5 text-secondary" />
                </div>
                <div>
                  <div className="font-display text-lg font-extrabold">
                    Static hosting friendly
                  </div>
                  <div className="mt-1 text-sm text-muted-foreground">
                    Vercel/Netlify can serve your game files from{" "}
                    <span className="font-mono text-foreground/90">
                      /public/games
                    </span>
                    . Keep slugs URL-safe.
                  </div>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-2">
                <button
                  type="button"
                  data-testid="admin-copy-example-path"
                  onClick={() => copyToClipboard("/games/retro-bowl/index.html")}
                  className={cn(
                    "inline-flex items-center justify-between gap-2 rounded-xl border border-border/70 bg-muted/15 px-3 py-2 text-left transition-all duration-300",
                    "hover:border-primary/25 hover:bg-primary/10 focus-ring",
                  )}
                >
                  <span className="text-xs font-semibold text-muted-foreground">
                    Example htmlPath
                  </span>
                  <span className="inline-flex items-center gap-2 text-xs font-extrabold text-foreground">
                    <span className="font-mono">/games/retro-bowl/index.html</span>
                    <Copy className="h-4 w-4 text-primary" />
                  </span>
                </button>

                <Link
                  href="/games"
                  data-testid="admin-to-games"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-border/70 bg-muted/20 px-3 py-2 text-sm font-extrabold text-foreground/90 transition-all duration-300 hover:border-accent/25 hover:bg-accent/10 hover:text-foreground focus-ring"
                >
                  <Sparkles className="h-4 w-4 text-accent" />
                  View live library
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="glass-card rounded-2xl p-4">
              <div className="flex flex-col gap-1 md:flex-row md:items-center md:justify-between">
                <div>
                  <div className="text-xs font-extrabold uppercase tracking-[0.18em] text-muted-foreground">
                    Inventory
                  </div>
                  <div className="mt-1 font-display text-lg font-extrabold">
                    {(data ?? []).length} games
                  </div>
                </div>
                <div className="text-xs text-muted-foreground">
                  Create: <span className="font-mono">POST {"/api/games"}</span> • Update:{" "}
                  <span className="font-mono">PUT {"/api/games/:id"}</span>
                </div>
              </div>

              <div className="mt-4">
                {isLoading ? (
                  <div className="space-y-3">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <div key={i} className="rounded-2xl border border-border/60 bg-muted/10 p-4 animate-pulse">
                        <div className="flex items-center gap-4">
                          <div className="h-16 w-24 rounded-2xl bg-muted/25" />
                          <div className="flex-1">
                            <div className="h-4 w-1/2 rounded bg-muted/25" />
                            <div className="mt-2 h-3 w-2/3 rounded bg-muted/20" />
                          </div>
                          <div className="h-9 w-20 rounded-xl bg-muted/25" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : error ? (
                  <div className="rounded-2xl border border-border/60 bg-muted/10 p-6">
                    <div className="font-display text-xl font-extrabold">
                      Couldn’t load admin data
                    </div>
                    <div className="mt-2 text-sm text-muted-foreground">
                      {String((error as Error)?.message ?? "Unknown error")}
                    </div>
                  </div>
                ) : filtered.length === 0 ? (
                  <div className="rounded-2xl border border-border/60 bg-muted/10 p-6">
                    <div className="font-display text-xl font-extrabold">
                      No games found
                    </div>
                    <div className="mt-2 text-sm text-muted-foreground">
                      Try a different search or add a new game.
                    </div>
                    <div className="mt-5">
                      <button
                        type="button"
                        data-testid="admin-empty-add"
                        onClick={() => setCreateOpen(true)}
                        className="btn-neon focus-ring inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-extrabold text-foreground"
                      >
                        <Plus className="h-4 w-4" />
                        Add game
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {filtered.map((g) => (
                      <div
                        key={g.id}
                        className={cn(
                          "group rounded-2xl border border-border/70 bg-muted/10 p-4 transition-all duration-300",
                          "hover:border-primary/20 hover:bg-primary/5",
                        )}
                      >
                        <div className="flex flex-col gap-4 md:flex-row md:items-center">
                          <div className="w-full md:w-52">
                            <GameCover
                              title={g.title}
                              coverImageUrl={g.coverImageUrl}
                              className="aspect-[16/9]"
                            />
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <div className="font-display text-lg font-extrabold">
                                {g.title}
                              </div>
                              <span className="rounded-full border border-border/70 bg-background/20 px-2.5 py-1 text-xs font-extrabold text-muted-foreground">
                                {g.slug}
                              </span>
                            </div>

                            <div className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                              {g.description || "No description."}
                            </div>

                            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                              <button
                                type="button"
                                data-testid={`admin-copy-htmlPath-${g.slug}`}
                                onClick={() => copyToClipboard(g.htmlPath)}
                                className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-muted/15 px-3 py-1.5 font-extrabold transition-all duration-200 hover:border-primary/25 hover:bg-primary/10 hover:text-foreground focus-ring"
                              >
                                <Copy className="h-3.5 w-3.5 text-primary" />
                                <span className="font-mono">{g.htmlPath}</span>
                              </button>

                              <a
                                href={g.htmlPath}
                                target="_blank"
                                rel="noreferrer"
                                data-testid={`admin-open-htmlPath-${g.slug}`}
                                className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-muted/15 px-3 py-1.5 font-extrabold transition-all duration-200 hover:border-secondary/25 hover:bg-secondary/10 hover:text-foreground focus-ring"
                              >
                                <ExternalLink className="h-3.5 w-3.5 text-secondary" />
                                Open file
                              </a>
                            </div>
                          </div>

                          <div className="flex flex-col gap-2 md:w-44">
                            <Link
                              href={`/games/${g.slug}`}
                              data-testid={`admin-play-${g.slug}`}
                              className="btn-neon focus-ring inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-extrabold text-foreground"
                            >
                              Play
                              <ArrowRight className="h-4 w-4" />
                            </Link>

                            <button
                              type="button"
                              data-testid={`admin-edit-${g.slug}`}
                              onClick={() => setEditGame(g)}
                              className="inline-flex items-center justify-center gap-2 rounded-xl border border-border/70 bg-muted/20 px-3 py-2 text-sm font-extrabold text-foreground/90 transition-all duration-300 hover:border-primary/25 hover:bg-primary/10 hover:text-foreground focus-ring"
                            >
                              <Pencil className="h-4 w-4 text-primary" />
                              Edit
                            </button>

                            <button
                              type="button"
                              data-testid={`admin-delete-${g.slug}`}
                              onClick={() => setDeleteGame(g)}
                              className="inline-flex items-center justify-center gap-2 rounded-xl border border-border/70 bg-muted/20 px-3 py-2 text-sm font-extrabold text-foreground/90 transition-all duration-300 hover:border-destructive/25 hover:bg-destructive/10 hover:text-foreground focus-ring"
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                              Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <GameFormDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        mode="create"
        pending={create.isPending}
        onCreate={(payload: CreateGameRequest) => {
          create.mutate(payload, {
            onSuccess: () => {
              toast({
                title: "Game created",
                description: "Your game is now in the library.",
              });
              setCreateOpen(false);
            },
            onError: (e) => {
              toast({
                title: "Create failed",
                description: String((e as Error)?.message ?? "Unknown error"),
                variant: "destructive",
              });
            },
          });
        }}
        onUpdate={() => {}}
      />

      <GameFormDialog
        open={editOpen}
        onOpenChange={(o) => {
          if (!o) setEditGame(null);
        }}
        mode="edit"
        game={editGame}
        pending={update.isPending}
        onCreate={() => {}}
        onUpdate={(updates: UpdateGameRequest) => {
          if (!editGame) return;

          update.mutate(
            { id: editGame.id, updates },
            {
              onSuccess: () => {
                toast({
                  title: "Game updated",
                  description: "Changes saved.",
                });
                setEditGame(null);
              },
              onError: (e) => {
                toast({
                  title: "Update failed",
                  description: String((e as Error)?.message ?? "Unknown error"),
                  variant: "destructive",
                });
              },
            },
          );
        }}
      />

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={(o) => {
          if (!o) setDeleteGame(null);
        }}
        title={`Delete "${deleteGame?.title ?? "game"}"?`}
        description="This removes the entry from your library. It does not delete any static HTML files from your host."
        confirmLabel={del.isPending ? "Deleting…" : "Delete"}
        onConfirm={() => {
          if (!deleteGame) return;

          del.mutate(deleteGame.id, {
            onSuccess: () => {
              toast({
                title: "Game deleted",
                description: "Removed from library.",
              });
              setDeleteGame(null);
            },
            onError: (e) => {
              toast({
                title: "Delete failed",
                description: String((e as Error)?.message ?? "Unknown error"),
                variant: "destructive",
              });
            },
          });
        }}
        confirmTestId="admin-delete-confirm"
        cancelTestId="admin-delete-cancel"
      />
    </Shell>
  );
}
