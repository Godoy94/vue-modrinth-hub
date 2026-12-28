<script setup lang="ts">
import type { Projeto } from "../types/projeto";
import {
  formatarData,
  formatarNumero,
  iconeTipo,
  linkProjeto,
  nomeLado,
  nomeTipo,
  versoesRecentes,
} from "../utils/projetos";

defineProps<{ projeto: Projeto | null; naLista: boolean }>();
const emit = defineEmits<{ lista: [projeto: Projeto]; fechar: [] }>();
</script>

<template>
  <section class="detalhe" aria-labelledby="detalhe-titulo">
    <template v-if="projeto">
      <div class="painel-topo">
        <h2 id="detalhe-titulo">Detalhes</h2>
        <button type="button" class="btn btn-pequeno" aria-label="Fechar detalhes" @click="emit('fechar')">×</button>
      </div>
      <div class="detalhe-cabecalho">
        <img v-if="projeto.icone" :src="projeto.icone" :alt="'Ícone de ' + projeto.titulo" width="72" height="72" />
        <span v-else class="icone-fallback grande" aria-hidden="true">{{ iconeTipo(projeto.tipo) }}</span>
        <div>
          <h3>{{ projeto.titulo }}</h3>
          <p class="muted">por {{ projeto.autor }} · {{ nomeTipo(projeto.tipo) }}</p>
        </div>
      </div>
      <p class="detalhe-desc">{{ projeto.descricao }}</p>
      <dl class="dados">
        <div>
          <dt>Downloads</dt>
          <dd>{{ projeto.downloads.toLocaleString("pt-BR") }}</dd>
        </div>
        <div>
          <dt>Seguidores</dt>
          <dd>{{ formatarNumero(projeto.seguidores) }}</dd>
        </div>
        <div>
          <dt>Atualizado</dt>
          <dd>{{ formatarData(projeto.atualizadoEm) }}</dd>
        </div>
        <div>
          <dt>Licença</dt>
          <dd>{{ projeto.licenca ?? "—" }}</dd>
        </div>
        <div>
          <dt>Cliente</dt>
          <dd>{{ nomeLado(projeto.cliente) }}</dd>
        </div>
        <div>
          <dt>Servidor</dt>
          <dd>{{ nomeLado(projeto.servidor) }}</dd>
        </div>
      </dl>
      <h4>Categorias</h4>
      <ul class="tags">
        <li v-for="c in projeto.categorias" :key="c">{{ c }}</li>
      </ul>
      <h4>Versões recentes do Minecraft</h4>
      <ul class="tags versoes">
        <li v-for="v in versoesRecentes(projeto.versoes)" :key="v">{{ v }}</li>
        <li v-if="!versoesRecentes(projeto.versoes).length" class="muted">—</li>
      </ul>
      <div class="detalhe-acoes">
        <button type="button" class="btn" :class="{ 'btn-ativo': naLista }" :aria-pressed="naLista" @click="emit('lista', projeto)">
          {{ naLista ? "✓ Remover do meu modpack" : "+ Adicionar ao meu modpack" }}
        </button>
        <a class="btn" :href="linkProjeto(projeto)" target="_blank" rel="noopener noreferrer">Ver no Modrinth ↗</a>
      </div>
    </template>
    <template v-else>
      <h2 id="detalhe-titulo">Detalhes</h2>
      <p class="muted">Selecione um projeto para ver downloads, licença, categorias e versões compatíveis.</p>
    </template>
  </section>
</template>
