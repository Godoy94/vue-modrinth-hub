import { flushPromises, mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App.vue";
import { mockModrinth } from "./test/fixtures";

async function montar() {
  const w = mount(App);
  await flushPromises();
  return w;
}

function ultimaUrl(fetchMock: ReturnType<typeof mockModrinth>) {
  return new URL(String(fetchMock.mock.calls.at(-1)?.[0]));
}

beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal("fetch", mockModrinth());
  vi.stubGlobal("scrollTo", vi.fn());
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("App Modrinth", () => {
  it("carrega projetos mais baixados", async () => {
    const fetchMock = mockModrinth();
    vi.stubGlobal("fetch", fetchMock);
    const w = await montar();
    expect(w.find("h1").text()).toBe("Modrinth Hub");
    expect(w.findAll(".projeto")).toHaveLength(3);
    expect(w.find('[data-test="stat-total"]').text()).toBe("45");
    expect(ultimaUrl(fetchMock).searchParams.get("index")).toBe("downloads");
  });

  it("mostra carregamento", async () => {
    vi.stubGlobal("fetch", vi.fn(() => new Promise(() => {})));
    const w = mount(App);
    await w.vm.$nextTick();
    expect(w.find(".state-loading").exists()).toBe(true);
  });

  it("mostra erro e tenta novamente", async () => {
    vi.stubGlobal("fetch", mockModrinth({ falhar: true }));
    const w = await montar();
    expect(w.find(".state-error").exists()).toBe(true);
    vi.stubGlobal("fetch", mockModrinth());
    await w.find(".state-error button").trigger("click");
    await flushPromises();
    expect(w.findAll(".projeto")).toHaveLength(3);
  });

  it("mostra vazio e limpa filtros", async () => {
    vi.stubGlobal("fetch", mockModrinth({ vazio: true }));
    const w = await montar();
    expect(w.find(".state-empty").exists()).toBe(true);
    vi.stubGlobal("fetch", mockModrinth());
    await w.find(".centralizado").trigger("click");
    await flushPromises();
    expect(w.findAll(".projeto")).toHaveLength(3);
  });

  it("filtra por tipo shader", async () => {
    const fetchMock = mockModrinth();
    vi.stubGlobal("fetch", fetchMock);
    const w = await montar();
    await w.findAll(".tipo-btn").find((b) => b.text().includes("Shaders"))!.trigger("click");
    await flushPromises();
    expect(ultimaUrl(fetchMock).searchParams.get("facets")).toContain("project_type:shader");
    expect(w.find(".projeto-titulo").text()).toContain("Complementary");
  });

  it("filtra por loader", async () => {
    const fetchMock = mockModrinth();
    vi.stubGlobal("fetch", fetchMock);
    const w = await montar();
    await w.find('select[aria-label="Filtrar por loader"]').setValue("fabric");
    await flushPromises();
    expect(ultimaUrl(fetchMock).searchParams.get("facets")).toContain("categories:fabric");
  });

  it("ordena por atualização", async () => {
    const fetchMock = mockModrinth();
    vi.stubGlobal("fetch", fetchMock);
    const w = await montar();
    await w.find('select[aria-label="Ordenar projetos"]').setValue("updated");
    await flushPromises();
    expect(ultimaUrl(fetchMock).searchParams.get("index")).toBe("updated");
  });

  it("busca com debounce", async () => {
    vi.useFakeTimers();
    const fetchMock = mockModrinth();
    vi.stubGlobal("fetch", fetchMock);
    const w = await montar();
    await w.find("#busca").setValue("sodium");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(400);
    await flushPromises();
    expect(ultimaUrl(fetchMock).searchParams.get("query")).toBe("sodium");
  });

  it("pagina resultados", async () => {
    const fetchMock = mockModrinth();
    vi.stubGlobal("fetch", fetchMock);
    const w = await montar();
    expect(w.find(".paginacao").text()).toContain("Página 1 de 3");
    await w.findAll(".paginacao .btn")[1].trigger("click");
    await flushPromises();
    expect(ultimaUrl(fetchMock).searchParams.get("offset")).toBe("20");
    expect(w.find(".paginacao").text()).toContain("Página 2 de 3");
    expect(w.findAll(".projeto")).toHaveLength(1);
  });

  it("abre detalhes do projeto", async () => {
    const w = await montar();
    await w.findAll(".projeto-corpo")[0].trigger("click");
    const d = w.find(".detalhe");
    expect(d.find("h3").text()).toBe("Sodium");
    expect(d.text()).toContain("270.933.383");
    expect(d.text()).toContain("Obrigatório");
    expect(d.findAll(".versoes li")[0].text()).toBe("1.21.5");
    await w.find('[aria-label="Fechar detalhes"]').trigger("click");
    expect(w.find(".detalhe h3").exists()).toBe(false);
  });

  it("adiciona ao modpack e persiste", async () => {
    const w = await montar();
    await w.findAll(".btn-lista")[0].trigger("click");
    await w.findAll(".btn-lista")[1].trigger("click");
    expect(w.find('[data-test="stat-modpack"]').text()).toBe("2");
    expect(JSON.parse(localStorage.getItem("modrinth-hub:modpack") ?? "[]")).toHaveLength(2);
    expect(w.findAll(".modpack-lista li")).toHaveLength(2);
    expect(w.findAll(".btn-lista")[0].text()).toContain("No modpack");
  });

  it("restaura modpack salvo, remove e limpa", async () => {
    localStorage.setItem(
      "modrinth-hub:modpack",
      JSON.stringify([
        { id: "AANobbMI", slug: "sodium", titulo: "Sodium", tipo: "mod", icone: null, autor: "jellysquid3" },
        { id: "x", slug: "iris", titulo: "Iris Shaders", tipo: "mod", icone: null, autor: "coderbot" },
      ]),
    );
    const w = await montar();
    expect(w.find('[data-test="stat-modpack"]').text()).toBe("2");
    await w.find('[aria-label="Remover Iris Shaders do meu modpack"]').trigger("click");
    expect(w.find('[data-test="stat-modpack"]').text()).toBe("1");
    await w.find(".modpack .btn").trigger("click");
    expect(w.find('[data-test="stat-modpack"]').text()).toBe("0");
  });

  it("adiciona pelo painel de detalhes", async () => {
    const w = await montar();
    await w.findAll(".projeto-corpo")[2].trigger("click");
    await w.find(".detalhe-acoes .btn").trigger("click");
    expect(w.find('[data-test="stat-modpack"]').text()).toBe("1");
    expect(w.find(".modpack-lista").text()).toContain("Lithium");
  });
});
