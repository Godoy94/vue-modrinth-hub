import { afterEach, describe, expect, it, vi } from "vitest";
import { jsonResponse, mockModrinth } from "../test/fixtures";
import type { ParametrosBusca } from "../types/projeto";
import { buscarProjetos, urlBusca } from "./modrinthApi";

const base: ParametrosBusca = { busca: "", tipo: "todos", loader: "todos", ordem: "downloads", pagina: 1, porPagina: 20 };

afterEach(() => vi.unstubAllGlobals());

describe("modrinthApi", () => {
  it("monta URL com ordenação e paginação", () => {
    const url = new URL(urlBusca({ ...base, pagina: 3 }));
    expect(url.origin + url.pathname).toBe("https://api.modrinth.com/v2/search");
    expect(url.searchParams.get("index")).toBe("downloads");
    expect(url.searchParams.get("offset")).toBe("40");
    expect(url.searchParams.get("limit")).toBe("20");
    expect(url.searchParams.has("facets")).toBe(false);
  });

  it("inclui busca e facets", () => {
    const url = new URL(urlBusca({ ...base, busca: " sodium ", tipo: "mod", loader: "fabric" }));
    expect(url.searchParams.get("query")).toBe("sodium");
    expect(JSON.parse(url.searchParams.get("facets") ?? "[]")).toEqual([["project_type:mod"], ["categories:fabric"]]);
  });

  it("busca e mapeia resultados", async () => {
    vi.stubGlobal("fetch", mockModrinth());
    const r = await buscarProjetos(base);
    expect(r.projetos).toHaveLength(3);
    expect(r.total).toBe(45);
  });

  it("trata falha de rede e erro HTTP", async () => {
    vi.stubGlobal("fetch", mockModrinth({ falhar: true }));
    await expect(buscarProjetos(base)).rejects.toThrow("Não foi possível conectar");
    vi.stubGlobal("fetch", mockModrinth({ status: 429 }));
    await expect(buscarProjetos(base)).rejects.toThrow("erro 429");
  });

  it("trata formato inesperado", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => jsonResponse({})));
    await expect(buscarProjetos(base)).rejects.toThrow("formato inesperado");
  });
});
