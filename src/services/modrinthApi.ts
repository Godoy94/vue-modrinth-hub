import type { ParametrosBusca, ProjetoApi, ResultadoBusca } from "../types/projeto";
import { mapearProjeto, montarFacets } from "../utils/projetos";
import { ApiError, fetchJson } from "./http";

export const MODRINTH_SEARCH = "https://api.modrinth.com/v2/search";

export function urlBusca(p: ParametrosBusca): string {
  const params = new URLSearchParams();
  if (p.busca.trim()) params.set("query", p.busca.trim());
  params.set("limit", String(p.porPagina));
  params.set("offset", String((Math.max(1, p.pagina) - 1) * p.porPagina));
  params.set("index", p.ordem);
  const facets = montarFacets(p.tipo, p.loader);
  if (facets.length) params.set("facets", JSON.stringify(facets));
  return `${MODRINTH_SEARCH}?${params.toString()}`;
}

export async function buscarProjetos(p: ParametrosBusca, signal?: AbortSignal): Promise<ResultadoBusca> {
  const data = await fetchJson(urlBusca(p), "API do Modrinth", signal);
  if (!data || typeof data !== "object" || !Array.isArray((data as { hits?: unknown }).hits)) {
    throw new ApiError("A API do Modrinth devolveu um formato inesperado.");
  }
  const resposta = data as { hits: ProjetoApi[]; total_hits?: number };
  const projetos = resposta.hits
    .filter((h) => h && typeof h.project_id === "string" && typeof h.title === "string")
    .map(mapearProjeto);
  return { projetos, total: typeof resposta.total_hits === "number" ? resposta.total_hits : projetos.length };
}
