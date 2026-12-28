export type TipoProjeto = "mod" | "modpack" | "shader" | "resourcepack" | "datapack";
export type Ordenacao = "relevance" | "downloads" | "follows" | "newest" | "updated";

export interface ProjetoApi {
  project_id: string;
  project_type: string;
  slug: string;
  author: string;
  title: string;
  description: string;
  categories?: string[];
  display_categories?: string[];
  versions?: string[];
  downloads: number;
  follows: number;
  icon_url?: string;
  date_modified?: string;
  license?: string;
  client_side?: string;
  server_side?: string;
}

export interface Projeto {
  id: string;
  slug: string;
  tipo: string;
  autor: string;
  titulo: string;
  descricao: string;
  categorias: string[];
  versoes: string[];
  downloads: number;
  seguidores: number;
  icone: string | null;
  atualizadoEm: string | null;
  licenca: string | null;
  cliente: string | null;
  servidor: string | null;
}

export interface ResultadoBusca {
  projetos: Projeto[];
  total: number;
}

export interface ParametrosBusca {
  busca: string;
  tipo: TipoProjeto | "todos";
  loader: string;
  ordem: Ordenacao;
  pagina: number;
  porPagina: number;
}

export interface ItemModpack {
  id: string;
  slug: string;
  titulo: string;
  tipo: string;
  icone: string | null;
  autor: string;
}
