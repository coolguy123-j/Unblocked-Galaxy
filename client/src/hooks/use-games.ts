import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import type {
  CreateGameRequest,
  UpdateGameRequest,
  GamesQueryParams,
} from "@shared/schema";
import { z } from "zod";

function parseWithLogging<T>(
  schema: z.ZodSchema<T>,
  data: unknown,
  label: string,
): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    console.error(`[Zod] ${label} validation failed:`, result.error.format());
    throw result.error;
  }
  return result.data;
}

function toSearchParams(input?: GamesQueryParams) {
  const sp = new URLSearchParams();
  if (!input) return sp;
  if (input.q) sp.set("q", input.q);
  if (input.tag) sp.set("tag", input.tag);
  return sp;
}

export function useGames(params?: GamesQueryParams) {
  const sp = toSearchParams(params);
  const url = sp.toString()
    ? `${api.games.list.path}?${sp.toString()}`
    : api.games.list.path;

  return useQuery({
    queryKey: [api.games.list.path, params?.q ?? "", params?.tag ?? ""],
    queryFn: async () => {
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch games");
      const data = await res.json();
      return parseWithLogging(api.games.list.responses[200], data, "games.list");
    },
  });
}

export function useGame(slug?: string) {
  return useQuery({
    queryKey: [api.games.get.path, slug ?? ""],
    enabled: Boolean(slug),
    queryFn: async () => {
      const url = buildUrl(api.games.get.path, { slug: slug as string });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch game");
      const data = await res.json();
      return parseWithLogging(api.games.get.responses[200], data, "games.get");
    },
  });
}

export function useCreateGame() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: CreateGameRequest) => {
      const validated = api.games.create.input.parse(input);
      const res = await fetch(api.games.create.path, {
        method: api.games.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });

      if (!res.ok) {
        if (res.status === 400) {
          const err = parseWithLogging(
            api.games.create.responses[400],
            await res.json(),
            "games.create.error",
          );
          throw new Error(err.message);
        }
        throw new Error("Failed to create game");
      }

      const data = await res.json();
      return parseWithLogging(
        api.games.create.responses[201],
        data,
        "games.create",
      );
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [api.games.list.path] });
    },
  });
}

export function useUpdateGame() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      updates,
    }: {
      id: string;
      updates: UpdateGameRequest;
    }) => {
      const validated = api.games.update.input.parse(updates);
      const url = buildUrl(api.games.update.path, { id });
      const res = await fetch(url, {
        method: api.games.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });

      if (!res.ok) {
        if (res.status === 400) {
          const err = parseWithLogging(
            api.games.update.responses[400],
            await res.json(),
            "games.update.error",
          );
          throw new Error(err.message);
        }
        if (res.status === 404) {
          const err = parseWithLogging(
            api.games.update.responses[404],
            await res.json(),
            "games.update.notFound",
          );
          throw new Error(err.message);
        }
        throw new Error("Failed to update game");
      }

      const data = await res.json();
      return parseWithLogging(
        api.games.update.responses[200],
        data,
        "games.update",
      );
    },
    onSuccess: (updated) => {
      qc.invalidateQueries({ queryKey: [api.games.list.path] });
      qc.invalidateQueries({ queryKey: [api.games.get.path] });
      // Prime detail cache by slug if present
      if (updated?.slug) {
        qc.setQueryData([api.games.get.path, updated.slug], updated);
      }
    },
  });
}

export function useDeleteGame() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const url = buildUrl(api.games.delete.path, { id });
      const res = await fetch(url, {
        method: api.games.delete.method,
        credentials: "include",
      });

      if (!res.ok) {
        if (res.status === 404) {
          const err = parseWithLogging(
            api.games.delete.responses[404],
            await res.json(),
            "games.delete.notFound",
          );
          throw new Error(err.message);
        }
        throw new Error("Failed to delete game");
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [api.games.list.path] });
      qc.invalidateQueries({ queryKey: [api.games.get.path] });
    },
  });
}
