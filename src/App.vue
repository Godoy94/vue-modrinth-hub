<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import DetalheProjeto from "./components/DetalheProjeto.vue";
import ModpackPanel from "./components/ModpackPanel.vue";
import ProjetoCard from "./components/ProjetoCard.vue";
import StatePanel from "./components/StatePanel.vue";
import { useLocalStorage } from "./composables/useLocalStorage";
import { mensagemDeErro } from "./services/http";
import { buscarProjetos } from "./services/modrinthApi";
import type { ItemModpack, Ordenacao, Projeto, TipoProjeto } from "./types/projeto";
import { LOADERS, ORDENS, TIPOS, alternarModpack, formatarNumero, totalPaginas } from "./utils/projetos";

const POR_PAGINA = 20;

const projetos = ref<Projeto[]>([]);
const total = ref(0);
const carregando = ref(true);
const erro = ref<string | null>(null);

const busca = ref("");
const buscaAplicada = ref("");
const tipo = ref<TipoProjeto | "todos">("todos");
const loader = ref("todos");
const ordem = ref<Ordenacao>("downloads");
const pagina = ref(1);
const selecionadoId = ref<string | null>(null);

const modpack = useLocalStorage<ItemModpack[]>("modrinth-hub:modpack", []);
const idsModpack = computed(() => modpack.value.map((i) => i.id));

let controlador: AbortController | null = null;
let temporizador: ReturnType<typeof setTimeout> | undefined;

async function carregar() {
  controlador?.abort();
  controlador = new AbortController();
  const signal = controlador.signal;
  carregando.value = true;
  erro.value = null;
  try {
    const r = await buscarProjetos(
      {
        busca: buscaAplicada.value,
        tipo: tipo.value,
        loader: loader.value,
        ordem: ordem.value,
        pagina: pagina.value,
        porPagina: POR_PAGINA,
      },
      signal,
    );
    projetos.value = r.projetos;
    total.value = r.total;
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") return;
    erro.value = mensagemDeErro(err);
    projetos.value = [];
    total.value = 0;
  } finally {
    if (!signal.aborted) carregando.value = false;
  }
}

onMounted(carregar);

watch(busca, (valor) => {
  clearTimeout(temporizador);
  temporizador = setTimeout(() => {
    if (valor === buscaAplicada.value) return;
    buscaAplicada.value = valor;
    pagina.value = 1;
    carregar();
  }, 350);
});

watch([tipo, loader, ordem], () => {
  pagina.value = 1;
  carregar();
});

watch(pagina, carregar);

const paginas = computed(() => totalPaginas(total.value, POR_PAGINA));
const selecionado = computed(() => projetos.value.find((p) => p.id === selecionadoId.value) ?? null);
const downloadsPagina = computed(() => projetos.value.reduce((s, p) => s + p.downloads, 0));

function alternarLista(projeto: Projeto) {
  modpack.value = alternarModpack(modpack.value, projeto);
}

function remover(id: string) {
  modpack.value = modpack.value.filter((i) => i.id !== id);
}

function limparFiltros() {
  busca.value = "";
  buscaAplicada.value = "";
  tipo.value = "todos";
  loader.value = "todos";
  ordem.value = "downloads";
  pagina.value = 1;
  carregar();
}

function irPara(p: number) {
  pagina.value = Math.min(Math.max(1, p), paginas.value);
  window.scrollTo?.({ top: 0, behavior: "smooth" });
}
</script>

<template>
  <div class="app">
    <header class="hero">
      <div class="hero-texto">
        <p class="eyebrow">🧱 Minecraft · Modrinth</p>
        <h1>Modrinth Hub</h1>
        <p class="subtitulo">
          Explore mods, shaders, modpacks, pacotes de recursos e datapacks do Minecraft, filtre por tipo e loader e monte
          a lista do seu modpack pessoal.
        </p>
        <form class="busca-grande" role="search" @submit.prevent>
          <label class="sr-only" for="busca">Buscar projetos</label>
          <input id="busca" v-model="busca" type="search" placeholder="Buscar mods, shaders, modpacks…" autocomplete="off" />
        </form>
      </div>
      <dl class="hero-stats" aria-label="Resumo">
        <div>
          <dt>Resultados</dt>
          <dd data-test="stat-total">{{ formatarNumero(total) }}</dd>
        </div>
        <div>
          <dt>Downloads na página</dt>
          <dd>{{ formatarNumero(downloadsPagina) }}</dd>
        </div>
        <div>
          <dt>Meu modpack</dt>
          <dd data-test="stat-modpack">{{ modpack.length }}</dd>
        </div>
      </dl>
    </header>

    <section class="filtros" aria-label="Filtros">
      <div class="tipos" role="group" aria-label="Tipo de projeto">
        <button
          v-for="t in TIPOS"
          :key="t.id"
          type="button"
          class="tipo-btn"
          :class="{ ativo: tipo === t.id }"
          :aria-pressed="tipo === t.id"
          @click="tipo = t.id"
        >
          <span aria-hidden="true">{{ t.icone }}</span> {{ t.nome }}
        </button>
      </div>
      <label class="campo">
        <span>Loader</span>
        <select v-model="loader" aria-label="Filtrar por loader">
          <option v-for="l in LOADERS" :key="l.id" :value="l.id">{{ l.nome }}</option>
        </select>
      </label>
      <label class="campo">
        <span>Ordenar por</span>
        <select v-model="ordem" aria-label="Ordenar projetos">
          <option v-for="o in ORDENS" :key="o.id" :value="o.id">{{ o.nome }}</option>
        </select>
      </label>
    </section>

    <div class="layout">
      <main class="principal">
        <StatePanel v-if="carregando" kind="loading" message="Buscando projetos no Modrinth…" />
        <StatePanel v-else-if="erro" kind="error" :message="erro" @retry="carregar" />
        <template v-else>
          <StatePanel v-if="!projetos.length" kind="empty" message="Nenhum projeto encontrado. Tente outra busca ou filtro." />
          <button v-if="!projetos.length" type="button" class="btn centralizado" @click="limparFiltros">Limpar filtros</button>
          <ul v-else class="lista">
            <li v-for="p in projetos" :key="p.id">
              <ProjetoCard
                :projeto="p"
                :na-lista="idsModpack.includes(p.id)"
                :selecionado="selecionadoId === p.id"
                @abrir="selecionadoId = selecionadoId === $event ? null : $event"
                @lista="alternarLista"
              />
            </li>
          </ul>
          <nav v-if="paginas > 1 && projetos.length" class="paginacao" aria-label="Paginação">
            <button type="button" class="btn" :disabled="pagina <= 1" @click="irPara(pagina - 1)">Anterior</button>
            <span>Página {{ pagina }} de {{ formatarNumero(paginas) }}</span>
            <button type="button" class="btn" :disabled="pagina >= paginas" @click="irPara(pagina + 1)">Próxima</button>
          </nav>
        </template>
      </main>

      <div class="lateral">
        <ModpackPanel :itens="modpack" @remover="remover" @limpar="modpack = []" />
        <DetalheProjeto
          :projeto="selecionado"
          :na-lista="selecionado ? idsModpack.includes(selecionado.id) : false"
          @lista="alternarLista"
          @fechar="selecionadoId = null"
        />
        
      </div>
    </div>

    <footer class="rodape">
      Dados: <a href="https://modrinth.com/" target="_blank" rel="noopener noreferrer">API pública do Modrinth</a>. Minecraft
      é marca registrada da Mojang Studios.
    </footer>
  </div>
</template>
