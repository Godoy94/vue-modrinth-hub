import type { ItemModpack, Ordenacao, Projeto, ProjetoApi, TipoProjeto } from "../types/projeto";

export const TIPOS: { id: TipoProjeto | "todos"; nome: string; icone: string }[] = [
  { id: "todos", nome: "Todos", icone: "🧭" },
  { id: "mod", nome: "Mods", icone: "🧩" },
  { id: "modpack", nome: "Modpacks", icone: "📦" },
  { id: "shader", nome: "Shaders", icone: "✨" },
  { id: "resourcepack", nome: "Pacotes de recursos", icone: "🎨" },
  { id: "datapack", nome: "Datapacks", icone: "📜" },
];

export const LOADERS: { id: string; nome: string }[] = [
  { id: "todos", nome: "Todos os loaders" },
  { id: "fabric", nome: "Fabric" },
  { id: "forge", nome: "Forge" },
  { id: "neoforge", nome: "NeoForge" },
  { id: "quilt", nome: "Quilt" },
  { id: "iris", nome: "Iris" },
  { id: "optifine", nome: "OptiFine" },
];

export const ORDENS: { id: Ordenacao; nome: string }[] = [
  { id: "relevance", nome: "Relevância" },
  { id: "downloads", nome: "Mais baixados" },
  { id: "follows", nome: "Mais seguidos" },
  { id: "updated", nome: "Atualizados recentemente" },
  { id: "newest", nome: "Mais novos" },
];

const TIPOS_SINGULAR: Record<string, string> = {
  mod: "Mod",
  modpack: "Modpack",
  shader: "Shader",
  resourcepack: "Pacote de recursos",
  datapack: "Datapack",
};

export function nomeTipo(tipo: string): string {
  return TIPOS_SINGULAR[tipo] ?? tipo;
}

export function iconeTipo(tipo: string): string {
  return TIPOS.find((t) => t.id === tipo)?.icone ?? "🧱";
}

export function montarFacets(tipo: string, loader: string): string[][] {
  const facets: string[][] = [];
  if (tipo && tipo !== "todos") facets.push([`project_type:${tipo}`]);
  if (loader && loader !== "todos") facets.push([`categories:${loader}`]);
  return facets;
}

export function mapearProjeto(api: ProjetoApi): Projeto {
  return {
    id: api.project_id,
    slug: api.slug ?? api.project_id,
    tipo: api.project_type ?? "mod",
    autor: api.author ?? "Desconhecido",
    titulo: api.title,
    descricao: api.description ?? "",
    categorias: (api.display_categories ?? api.categories ?? []).filter((c) => typeof c === "string"),
    versoes: api.versions ?? [],
    downloads: api.downloads ?? 0,
    seguidores: api.follows ?? 0,
    icone: api.icon_url || null,
    atualizadoEm: api.date_modified ?? null,
    licenca: api.license ?? null,
    cliente: api.client_side ?? null,
    servidor: api.server_side ?? null,
  };
}

export function formatarNumero(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toLocaleString("pt-BR", { maximumFractionDigits: 1 }) + " mi";
  if (n >= 1_000) return (n / 1_000).toLocaleString("pt-BR", { maximumFractionDigits: 1 }) + " mil";
  return n.toLocaleString("pt-BR");
}

export function formatarData(iso: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" });
}

const LADOS: Record<string, string> = {
  required: "Obrigatório",
  optional: "Opcional",
  unsupported: "Não suportado",
  unknown: "Desconhecido",
};

export function nomeLado(valor: string | null): string {
  if (!valor) return "—";
  return LADOS[valor] ?? valor;
}

export function versoesRecentes(versoes: string[], quantidade = 4): string[] {
  const estaveis = versoes.filter((v) => /^\d+(\.\d+)*$/.test(v));
  return estaveis.slice(-quantidade).reverse();
}

export function alternarModpack(lista: ItemModpack[], projeto: Projeto): ItemModpack[] {
  if (lista.some((i) => i.id === projeto.id)) return lista.filter((i) => i.id !== projeto.id);
  return [
    ...lista,
    { id: projeto.id, slug: projeto.slug, titulo: projeto.titulo, tipo: projeto.tipo, icone: projeto.icone, autor: projeto.autor },
  ];
}

export function contarPorTipo(lista: ItemModpack[]): { tipo: string; nome: string; total: number }[] {
  const mapa = new Map<string, number>();
  for (const i of lista) mapa.set(i.tipo, (mapa.get(i.tipo) ?? 0) + 1);
  return [...mapa.entries()].map(([tipo, total]) => ({ tipo, nome: nomeTipo(tipo), total }));
}

export function linkProjeto(item: { tipo: string; slug: string }): string {
  return `https://modrinth.com/${item.tipo}/${item.slug}`;
}

export function totalPaginas(total: number, porPagina: number, maximoApi = 10_000): number {
  const acessivel = Math.min(total, maximoApi);
  return Math.max(1, Math.ceil(acessivel / porPagina));
}
