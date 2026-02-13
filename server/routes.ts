import type { Express } from "express";
import type { Server } from "http";
import { z } from "zod";
import { api } from "@shared/routes";
import { storage } from "./storage";

function parseTagsToCanonical(tags: string): string {
  return tags
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean)
    .join(",");
}

function slugify(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/['\"`]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

async function seedDatabase(): Promise<void> {
  const existing = await storage.getGames();
  
  // Games to delete
  const gamesToDelete = ["retro-runner", "star-ship-skirmish", "pixel-puzzle"];
  for (const slug of gamesToDelete) {
    const game = existing.find(g => g.slug === slug);
    if (game) {
      await storage.deleteGame(game.id);
    }
  }

  // Refresh existing list after deletions
  const currentGames = await storage.getGames();

  // User's specific games (including previous ones)
  const userGames = [
    {
      slug: "crossy-road",
      title: "Crossy Road",
      description: "Endless arcade hopper.",
      tags: "arcade,endless,casual",
      htmlPath: "/games/crossy-road/index.html",
      coverImageUrl: "",
    },
    {
      slug: "death-run-3d",
      title: "Death Run 3D",
      description: "Neon tunnel runner.",
      tags: "runner,neon,action",
      htmlPath: "/games/death-run-3d/index.html",
      coverImageUrl: "",
    },
    {
      slug: "nz-portable",
      title: "NZ: Portable",
      description: "Classic zombie survival.",
      tags: "shooter,zombies,fps",
      htmlPath: "/games/nz-portable/index.html",
      coverImageUrl: "",
    },
    {
      slug: "ultrakill",
      title: "ULTRAKILL",
      description: "Ultra-fast retro FPS.",
      tags: "fps,action,retro",
      htmlPath: "/games/ultrakill/index.html",
      coverImageUrl: "",
    },
    {
      slug: "blocky-snakes",
      title: "Blocky Snakes",
      description: "3D snake survival game.",
      tags: "arcade,3d,snake",
      htmlPath: "/games/blocky-snakes/index.html",
      coverImageUrl: "",
    },
    {
      slug: "minecraft",
      title: "Minecraft 1.12.2",
      description: "Legendary sandbox building game.",
      tags: "sandbox,building,survival",
      htmlPath: "/games/minecraft/index.html",
      coverImageUrl: "",
    },
    {
      slug: "buckshot-roulette",
      title: "Buckshot Roulette",
      description: "High-stakes game of chance.",
      tags: "horror,strategy",
      htmlPath: "/games/buckshot-roulette/index.html",
      coverImageUrl: "",
    },
    {
      slug: "retro-bowl",
      title: "Retro Bowl",
      description: "8-bit American football manager.",
      tags: "sports,football,retro",
      htmlPath: "/games/retro-bowl/index.html",
      coverImageUrl: "",
    },
    {
      slug: "cubefield",
      title: "Cubefield",
      description: "Avoid the cubes in this classic runner.",
      tags: "classic,runner,arcade",
      htmlPath: "/games/cubefield/index.html",
      coverImageUrl: "",
    },
    {
      slug: "slope",
      title: "Slope Plus",
      description: "Endless 3D rolling game.",
      tags: "3d,runner,action",
      htmlPath: "/games/slope/index.html",
      coverImageUrl: "",
    },
  ];

  for (const game of userGames) {
    const found = currentGames.find(g => g.slug === game.slug);
    if (!found) {
      await storage.createGame(game);
    }
  }
}

export async function registerRoutes(
  httpServer: Server,
  app: Express,
): Promise<Server> {
  seedDatabase().catch((err) => {
    // eslint-disable-next-line no-console
    console.error("Seed error", err);
  });

  app.get(api.games.list.path, async (req, res) => {
    const input = api.games.list.input?.safeParse(req.query);
    const q = typeof req.query.q === "string" ? req.query.q : undefined;
    const tag = typeof req.query.tag === "string" ? req.query.tag : undefined;

    if (input && !input.success) {
      return res.status(400).json({
        message: input.error.errors[0]?.message ?? "Invalid query",
        field: input.error.errors[0]?.path?.join("."),
      });
    }

    const rows = await storage.getGames({ q, tag });
    return res.json(rows);
  });

  app.get(api.games.get.path, async (req, res) => {
    const slug = String(req.params.slug || "");
    const game = await storage.getGameBySlug(slug);
    if (!game) {
      return res.status(404).json({ message: "Game not found" });
    }
    return res.json(game);
  });

  app.post(api.games.create.path, async (req, res) => {
    try {
      const input = api.games.create.input
        .extend({
          title: z.string().min(1),
          slug: z.string().optional(),
          description: z.string().optional(),
          tags: z.string().optional(),
          htmlPath: z.string().min(1),
          coverImageUrl: z.string().optional(),
        })
        .transform((v) => {
          const title = v.title.trim();
          const slug = (v.slug ? v.slug.trim() : "") || slugify(title);
          return {
            slug,
            title,
            description: (v.description ?? "").trim(),
            tags: parseTagsToCanonical((v.tags ?? "").trim()),
            htmlPath: v.htmlPath.trim(),
            coverImageUrl: (v.coverImageUrl ?? "").trim(),
          };
        })
        .parse(req.body);

      const created = await storage.createGame(input);
      return res.status(201).json(created);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0]?.message ?? "Validation error",
          field: err.errors[0]?.path?.join("."),
        });
      }
      throw err;
    }
  });

  app.put(api.games.update.path, async (req, res) => {
    const id = String(req.params.id || "");
    const existing = await storage.getGameById(id);
    if (!existing) {
      return res.status(404).json({ message: "Game not found" });
    }

    try {
      const input = api.games.update.input
        .extend({
          slug: z.string().optional(),
          title: z.string().optional(),
          description: z.string().optional(),
          tags: z.string().optional(),
          htmlPath: z.string().optional(),
          coverImageUrl: z.string().optional(),
        })
        .transform((v) => ({
          ...v,
          slug: v.slug ? slugify(v.slug) : undefined,
          title: v.title ? v.title.trim() : undefined,
          description: v.description ? v.description.trim() : undefined,
          tags: v.tags ? parseTagsToCanonical(v.tags) : undefined,
          htmlPath: v.htmlPath ? v.htmlPath.trim() : undefined,
          coverImageUrl: v.coverImageUrl ? v.coverImageUrl.trim() : undefined,
        }))
        .parse(req.body);

      const updated = await storage.updateGame(id, input);
      return res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0]?.message ?? "Validation error",
          field: err.errors[0]?.path?.join("."),
        });
      }
      throw err;
    }
  });

  app.delete(api.games.delete.path, async (req, res) => {
    const id = String(req.params.id || "");
    const existing = await storage.getGameById(id);
    if (!existing) {
      return res.status(404).json({ message: "Game not found" });
    }

    await storage.deleteGame(id);
    return res.status(204).send();
  });

  return httpServer;
}
