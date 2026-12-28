<script setup lang="ts">
import { ref } from "vue";
import type { Projeto } from "../types/projeto";
import { formatarData, formatarNumero, iconeTipo, linkProjeto, nomeTipo } from "../utils/projetos";

defineProps<{
  projeto: Projeto;
  naLista: boolean;
  selecionado: boolean;
}>();

const emit = defineEmits<{ abrir: [id: string]; lista: [projeto: Projeto] }>();
const falhou = ref(false);
</script>

<template>
  <article class="projeto" :class="{ selecionado, 'na-lista': naLista }">
    <button type="button" class="projeto-corpo" :aria-label="'Ver detalhes de ' + projeto.titulo" @click="emit('abrir', projeto.id)">
      <span class="icone">
        <img
          v-if="projeto.icone && !falhou"
          :src="projeto.icone"
          :alt="'Ícone de ' + projeto.titulo"
          width="64"
          height="64"
          loading="lazy"
          @error="falhou = true"
        />
        <span v-else class="icone-fallback" aria-hidden="true">{{ iconeTipo(projeto.tipo) }}</span>
      </span>
      <span class="projeto-info">
        <span class="projeto-topo">
          <span class="projeto-titulo">{{ projeto.titulo }}</span>
          <span class="tipo-badge">{{ nomeTipo(projeto.tipo) }}</span>
        </span>
        <span class="projeto-autor">por {{ projeto.autor }}</span>
        <span class="projeto-desc">{{ projeto.descricao }}</span>
        <span class="projeto-meta">
          <span>⬇ {{ formatarNumero(projeto.downloads) }}</span>
          <span>♥ {{ formatarNumero(projeto.seguidores) }}</span>
          <span>Atualizado em {{ formatarData(projeto.atualizadoEm) }}</span>
        </span>
      </span>
    </button>
    <div class="projeto-acoes">
      <button
        type="button"
        class="btn-lista"
        :class="{ ativo: naLista }"
        :aria-pressed="naLista"
        :aria-label="(naLista ? 'Remover ' : 'Adicionar ') + projeto.titulo + (naLista ? ' do meu modpack' : ' ao meu modpack')"
        @click="emit('lista', projeto)"
      >
        {{ naLista ? "✓ No modpack" : "+ Modpack" }}
      </button>
      <a class="link-externo" :href="linkProjeto(projeto)" target="_blank" rel="noopener noreferrer" :aria-label="'Abrir ' + projeto.titulo + ' no Modrinth'">
        Modrinth ↗
      </a>
    </div>
  </article>
</template>
