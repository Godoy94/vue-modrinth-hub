import { describe, expect, it } from "vitest";
import { PROJETOS } from "../test/fixtures";
import {
  alternarModpack,
  contarPorTipo,
  formatarData,
  formatarNumero,
  iconeTipo,
  linkProjeto,
  mapearProjeto,
  montarFacets,
  nomeLado,
  nomeTipo,
  totalPaginas,
  versoesRecentes,
} from "./projetos";

const projetos = PROJETOS.map(mapearProjeto);

describe("utilidades Modrinth", () => {
  it("mapeia projeto", () => {
    const p = projetos[0];
    expect(p).toMatchObject({ id: "AANobbMI", slug: "sodium", tipo: "mod", autor: "jellysquid3", downloads: 270933383 });
    expect(p.categorias).toContain("fabric");
  });

  it("monta facets de tipo e loader", () => {
    expect(montarFacets("todos", "todos")).toEqual([]);
    expect(montarFacets("shader", "iris")).toEqual([["project_type:shader"], ["categories:iris"]]);
    expect(montarFacets("mod", "todos")).toEqual([["project_type:mod"]]);
  });

  it("nomeia tipos e lados", () => {
    expect(nomeTipo("modpack")).toBe("Modpack");
    expect(nomeTipo("resourcepack")).toBe("Pacote de recursos");
    expect(iconeTipo("shader")).toBe("✨");
    expect(iconeTipo("x")).toBe("🧱");
    expect(nomeLado("required")).toBe("Obrigatório");
    expect(nomeLado(null)).toBe("—");
  });

  it("formata números grandes", () => {
    expect(formatarNumero(270933383)).toBe("270,9 mi");
    expect(formatarNumero(44140)).toBe("44,1 mil");
    expect(formatarNumero(950)).toBe("950");
  });

  it("formata datas", () => {
    expect(formatarData(null)).toBe("—");
    expect(formatarData("xx")).toBe("—");
    expect(formatarData("2026-12-08T17:00:43Z")).toContain("2026");
  });

  it("lista versões estáveis recentes", () => {
    expect(versoesRecentes(projetos[0].versoes)).toEqual(["1.21.5", "1.21.1", "1.21", "1.20.1"]);
  });

  it("alterna itens do modpack e conta por tipo", () => {
    const lista = alternarModpack([], projetos[0]);
    expect(lista[0]).toMatchObject({ id: "AANobbMI", titulo: "Sodium" });
    expect(alternarModpack(lista, projetos[0])).toEqual([]);
    expect(contarPorTipo([...lista, { ...lista[0], id: "z", tipo: "shader" }])).toEqual([
      { tipo: "mod", nome: "Mod", total: 1 },
      { tipo: "shader", nome: "Shader", total: 1 },
    ]);
  });

  it("gera link do projeto e calcula páginas", () => {
    expect(linkProjeto(projetos[0])).toBe("https://modrinth.com/mod/sodium");
    expect(totalPaginas(45, 20)).toBe(3);
    expect(totalPaginas(0, 20)).toBe(1);
    expect(totalPaginas(50000, 20)).toBe(500);
  });
});
