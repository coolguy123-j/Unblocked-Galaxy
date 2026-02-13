import { useEffect, useMemo } from "react";
import { z } from "zod";
import type { Game, CreateGameRequest, UpdateGameRequest } from "@shared/schema";
import { insertGameSchema } from "@shared/schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Save, Sparkles } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Form } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const createSchema = insertGameSchema.extend({
  title: z.string().min(2, "Title must be at least 2 characters"),
  slug: z
    .string()
    .min(2, "Slug must be at least 2 characters")
    .regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers, and hyphens only"),
  htmlPath: z
    .string()
    .min(1, "HTML path is required")
    .regex(/^\/games\/[a-z0-9-]+\/index\.html$/, "Example: /games/retro-bowl/index.html"),
  coverImageUrl: z.string().optional(),
  tags: z.string().optional(),
  description: z.string().optional(),
});

type CreateFormValues = z.infer<typeof createSchema>;

function toDefaults(game?: Game | null): CreateFormValues {
  return {
    slug: game?.slug ?? "",
    title: game?.title ?? "",
    description: game?.description ?? "",
    tags: game?.tags ?? "",
    htmlPath: game?.htmlPath ?? "",
    coverImageUrl: game?.coverImageUrl ?? "",
  };
}

export default function GameFormDialog({
  open,
  onOpenChange,
  mode,
  game,
  onCreate,
  onUpdate,
  pending,
}: {
  open: boolean;
  onOpenChange: (next: boolean) => void;
  mode: "create" | "edit";
  game?: Game | null;
  onCreate: (data: CreateGameRequest) => void;
  onUpdate: (updates: UpdateGameRequest) => void;
  pending: boolean;
}) {
  const defaults = useMemo(() => toDefaults(game), [game]);

  const form = useForm<CreateFormValues>({
    resolver: zodResolver(createSchema),
    defaultValues: defaults,
    mode: "onChange",
  });

  useEffect(() => {
    if (open) form.reset(defaults);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, game?.id]);

  const title =
    mode === "create" ? "Add a new game" : `Edit: ${game?.title ?? "Game"}`;
  const desc =
    mode === "create"
      ? "Add your own HTML games and make them instantly playable."
      : "Update metadata, paths, tags, or cover art.";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass-card border border-border/70 sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl font-extrabold">
            {title}
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            {desc}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit((values) => {
              const payload: CreateGameRequest = {
                slug: values.slug.trim(),
                title: values.title.trim(),
                description: (values.description ?? "").trim(),
                tags: (values.tags ?? "").trim(),
                htmlPath: values.htmlPath.trim(),
                coverImageUrl: (values.coverImageUrl ?? "").trim(),
              };

              if (mode === "create") onCreate(payload);
              else {
                const updates: UpdateGameRequest = payload;
                onUpdate(updates);
              }
            })}
            className="space-y-4"
          >
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <label className="text-xs font-extrabold uppercase tracking-[0.18em] text-muted-foreground">
                  Title
                </label>
                <Input
                  data-testid="gameform-title"
                  placeholder="Retro Bowl"
                  {...form.register("title")}
                  className="rounded-xl border-2 border-border bg-background/40"
                />
                {form.formState.errors.title && (
                  <p className="text-xs font-semibold text-destructive">
                    {form.formState.errors.title.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <label className="text-xs font-extrabold uppercase tracking-[0.18em] text-muted-foreground">
                  Slug
                </label>
                <Input
                  data-testid="gameform-slug"
                  placeholder="retro-bowl"
                  {...form.register("slug")}
                  className="rounded-xl border-2 border-border bg-background/40 font-mono"
                />
                {form.formState.errors.slug && (
                  <p className="text-xs font-semibold text-destructive">
                    {form.formState.errors.slug.message}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <label className="text-xs font-extrabold uppercase tracking-[0.18em] text-muted-foreground">
                  HTML Path
                </label>
                <Input
                  data-testid="gameform-htmlPath"
                  placeholder="/games/retro-bowl/index.html"
                  {...form.register("htmlPath")}
                  className="rounded-xl border-2 border-border bg-background/40 font-mono"
                />
                {form.formState.errors.htmlPath && (
                  <p className="text-xs font-semibold text-destructive">
                    {form.formState.errors.htmlPath.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <label className="text-xs font-extrabold uppercase tracking-[0.18em] text-muted-foreground">
                  Cover Image URL (optional)
                </label>
                <Input
                  data-testid="gameform-coverImageUrl"
                  placeholder="/images/retro-bowl.jpg"
                  {...form.register("coverImageUrl")}
                  className="rounded-xl border-2 border-border bg-background/40 font-mono"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-extrabold uppercase tracking-[0.18em] text-muted-foreground">
                Tags (comma-separated)
              </label>
              <Input
                data-testid="gameform-tags"
                placeholder="sports, arcade, classic"
                {...form.register("tags")}
                className="rounded-xl border-2 border-border bg-background/40"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-extrabold uppercase tracking-[0.18em] text-muted-foreground">
                Description
              </label>
              <Textarea
                data-testid="gameform-description"
                placeholder="A fast, addictive football sim — perfect for quick breaks."
                {...form.register("description")}
                className="min-h-28 rounded-xl border-2 border-border bg-background/40"
              />
            </div>

            <div className="flex flex-col-reverse gap-2 pt-2 md:flex-row md:items-center md:justify-end">
              <Button
                type="button"
                variant="secondary"
                data-testid="gameform-cancel"
                onClick={() => onOpenChange(false)}
                className="rounded-xl"
              >
                Cancel
              </Button>

              <Button
                type="submit"
                data-testid="gameform-submit"
                disabled={pending || !form.formState.isValid}
                className={cn(
                  "rounded-xl font-extrabold",
                  "bg-gradient-to-r from-primary to-secondary text-primary-foreground",
                  "shadow-lg shadow-black/30 hover:shadow-xl hover:-translate-y-0.5",
                  "transition-all duration-200",
                )}
              >
                {pending ? (
                  <span className="inline-flex items-center gap-2">
                    <Sparkles className="h-4 w-4 animate-pulse" />
                    Saving…
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-2">
                    <Save className="h-4 w-4" />
                    {mode === "create" ? "Create game" : "Save changes"}
                  </span>
                )}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
