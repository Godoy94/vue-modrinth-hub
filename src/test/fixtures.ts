import { vi } from "vitest";
import type { ProjetoApi } from "../types/projeto";

function projeto(
  id: string,
  slug: string,
  title: string,
  tipo: string,
  autor: string,
  downloads: number,
  categorias: string[],
): ProjetoApi {
  return {
    project_id: id,
    project_type: tipo,
    slug,
    author: autor,
    title,
    description: `Descrição de ${title} para Minecraft.`,
    categories: categorias,
    display_categories: categorias,
    versions: ["1.20.1", "1.21", "1.21.1", "1.21.4-rc1", "1.21.5"],
    downloads,
    follows: Math.round(downloads / 1000),
    icon_url: `https://cdn.modrinth.com/data/${id}/icon.webp`,
    date_modified: "2026-12-08T17:00:43.905879+00:00",
    license: "MIT",
    client_side: "required",
    server_side: "unsupported",
  };
}

export const PROJETOS: ProjetoApi[] = [
  projeto("AANobbMI", "sodium", "Sodium", "mod", "jellysquid3", 270933383, ["fabric", "neoforge", "optimization"]),
  projeto("P7dR8mSH", "fabric-api", "Fabric API", "mod", "modmuss50", 210000000, ["fabric", "library"]),
  projeto("gvQqBUqZ", "lithium", "Lithium", "mod", "jellysquid3", 150000000, ["fabric", "optimization"]),
];

export const SHADERS: ProjetoApi[] = [
  projeto("HVnmMxH1", "complementary-reimagined", "Complementary Shaders - Reimagined", "shader", "EminGT", 60000000, ["iris", "optifine"]),
];

export function jsonResponse(body: unknown, status = 200): Response {
  return { ok: status >= 200 && status < 300, status, json: async () => body } as unknown as Response;
}

export function mockModrinth(opcoes: { falhar?: boolean; status?: number; vazio?: boolean } = {}) {
  return vi.fn(async (input: RequestInfo | URL) => {
    const url = new URL(String(input));
    if (opcoes.falhar) throw new TypeError("Failed to fetch");
    if (opcoes.status) return jsonResponse({}, opcoes.status);
    if (opcoes.vazio) return jsonResponse({ hits: [], total_hits: 0 });
    const facets = url.searchParams.get("facets") ?? "";
    if (facets.includes("project_type:shader")) return jsonResponse({ hits: SHADERS, total_hits: 1 });
    const offset = Number(url.searchParams.get("offset") ?? 0);
    if (offset > 0) return jsonResponse({ hits: [PROJETOS[2]], total_hits: 45 });
    return jsonResponse({ hits: PROJETOS, total_hits: 45 });
  });
}
