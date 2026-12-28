<script setup lang="ts">
import { computed } from "vue";
import type { ItemModpack } from "../types/projeto";
import { contarPorTipo, iconeTipo, linkProjeto, nomeTipo } from "../utils/projetos";

const props = defineProps<{ itens: ItemModpack[] }>();
const emit = defineEmits<{ remover: [id: string]; limpar: [] }>();

const resumo = computed(() => contarPorTipo(props.itens));
</script>

<template>
  <aside class="modpack" aria-labelledby="modpack-titulo">
    <div class="painel-topo">
      <h2 id="modpack-titulo">Meu modpack <span class="contador">{{ itens.length }}</span></h2>
      <button v-if="itens.length" type="button" class="btn btn-pequeno" @click="emit('limpar')">Limpar</button>
    </div>
    <p v-if="!itens.length" class="muted">
      Sua lista está vazia. Use “+ Modpack” para guardar mods, shaders e pacotes que você quer instalar.
    </p>
    <template v-else>
      <ul class="resumo-tipos" aria-label="Resumo por tipo">
        <li v-for="r in resumo" :key="r.tipo">{{ iconeTipo(r.tipo) }} {{ r.total }} {{ r.nome.toLowerCase() }}</li>
      </ul>
      <ul class="modpack-lista">
        <li v-for="i in itens" :key="i.id">
          <img v-if="i.icone" :src="i.icone" alt="" width="36" height="36" loading="lazy" />
          <span v-else class="mini-icone" aria-hidden="true">{{ iconeTipo(i.tipo) }}</span>
          <span class="modpack-info">
            <a :href="linkProjeto(i)" target="_blank" rel="noopener noreferrer">{{ i.titulo }}</a>
            <span class="muted">{{ nomeTipo(i.tipo) }} · {{ i.autor }}</span>
          </span>
          <button type="button" class="remover" :aria-label="'Remover ' + i.titulo + ' do meu modpack'" @click="emit('remover', i.id)">
            ×
          </button>
        </li>
      </ul>
    </template>
  </aside>
</template>
