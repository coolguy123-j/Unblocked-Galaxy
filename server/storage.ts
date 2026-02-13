import { eq } from "drizzle-orm";
import { db } from "./db";
import {
  games,
  type CreateGameRequest,
  type UpdateGameRequest,
  type GameResponse,
} from "@shared/schema";

export interface IStorage {
  getGames(params?: { q?: string; tag?: string }): Promise<GameResponse[]>;
  getGameBySlug(slug: string): Promise<GameResponse | undefined>;
  getGameById(id: string): Promise<GameResponse | undefined>;
  createGame(game: CreateGameRequest): Promise<GameResponse>;
  updateGame(id: string, updates: UpdateGameRequest): Promise<GameResponse>;
  deleteGame(id: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getGames(params?: { q?: string; tag?: string }): Promise<GameResponse[]> {
    const rows = await db.select().from(games);

    const q = params?.q?.trim().toLowerCase();
    const tag = params?.tag?.trim().toLowerCase();

    return rows.filter((g) => {
      const titleMatch = q ? g.title.toLowerCase().includes(q) : true;
      const descMatch = q ? g.description.toLowerCase().includes(q) : true;
      const tagsNorm = (g.tags ?? "").toLowerCase();
      const tagsMatch = q ? tagsNorm.includes(q) : true;
      const qMatch = q ? titleMatch || descMatch || tagsMatch : true;

      const tagMatch = tag ? tagsNorm.split(",").map((t) => t.trim()).includes(tag) : true;

      return qMatch && tagMatch;
    });
  }

  async getGameBySlug(slug: string): Promise<GameResponse | undefined> {
    const [row] = await db.select().from(games).where(eq(games.slug, slug));
    return row;
  }

  async getGameById(id: string): Promise<GameResponse | undefined> {
    const [row] = await db.select().from(games).where(eq(games.id, id));
    return row;
  }

  async createGame(game: CreateGameRequest): Promise<GameResponse> {
    const [created] = await db.insert(games).values(game).returning();
    return created;
  }

  async updateGame(id: string, updates: UpdateGameRequest): Promise<GameResponse> {
    const [updated] = await db.update(games).set(updates).where(eq(games.id, id)).returning();
    return updated;
  }

  async deleteGame(id: string): Promise<void> {
    await db.delete(games).where(eq(games.id, id));
  }
}

export const storage = new DatabaseStorage();
