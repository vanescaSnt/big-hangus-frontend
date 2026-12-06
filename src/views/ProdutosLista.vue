<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { listarProdutos, excluirProduto } from '../services/produtos'

const route = useRoute()
const router = useRouter()

const MENSAGENS_DE_SUCESSO = {
  criado: 'Produto cadastrado com sucesso.',
  alterado: 'Produto alterado com sucesso.',
}
const confirmacao = ref(MENSAGENS_DE_SUCESSO[route.query.salvo] ?? '')

const produtos = ref([])
const busca = ref('')
const carregando = ref(false)
const mensagemDeErro = ref('')
const erroDaExclusao = ref('')

async function carregarProdutos() {
  carregando.value = true
  mensagemDeErro.value = ''
  try {
    produtos.value = await listarProdutos({ nome: busca.value.trim() })
  } catch (erro) {
    mensagemDeErro.value = erro.message
  } finally {
    carregando.value = false
  }
}

async function excluir(produto) {
  const confirmou = window.confirm(`Deseja realmente excluir "${produto.nome}"?`)
  if (!confirmou) return

  erroDaExclusao.value = ''
  confirmacao.value = ''

  try {
    await excluirProduto(produto.id)
    await carregarProdutos()
    confirmacao.value = 'Produto excluído com sucesso.'
    setTimeout(() => {
      confirmacao.value = ''
    }, 4000)
  } catch (erro) {
    erroDaExclusao.value = erro.message
    if (erro.status === 404) carregarProdutos()
  }
}

onMounted(() => {
  carregarProdutos()
  if (confirmacao.value) {
    router.replace({ path: '/produtos' })

    setTimeout(() => {
      confirmacao.value = ''
    }, 4000)
  }
})

function formatarPreco(valor) {
  return Number(valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}
</script>

<template>
  <div class="topo">
    <h1>Produtos</h1>
    <RouterLink to="/produtos/novo" class="btn">Novo produto</RouterLink>
  </div>

  <p v-if="confirmacao" class="confirmacao">{{ confirmacao }}</p>
  <p v-if="erroDaExclusao" class="erro-exclusao">{{ erroDaExclusao }}</p>

  <div class="card">
    <form class="busca" @submit.prevent="carregarProdutos">
      <input v-model="busca" type="search" placeholder="Buscar produto por nome" />
      <button type="submit" class="btn">Buscar</button>
    </form>

    <p v-if="carregando" class="estado">Carregando...</p>
    <p v-else-if="mensagemDeErro" class="estado estado-erro">{{ mensagemDeErro }}</p>
    <p v-else-if="produtos.length === 0" class="estado">Nenhum produto encontrado.</p>

    <div v-else class="tabela">
      <table>
        <thead>
          <tr>
            <th>Nome</th>
            <th>Categoria</th>
            <th>Descrição</th>
            <th>Preço</th>
            <th>Status</th>
            <th>Ações</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="produto in produtos" :key="produto.id">
            <td>{{ produto.nome }}</td>
            <td>{{ produto.categoria }}</td>
            <td>{{ produto.descricao ?? '—' }}</td>
            <td>{{ formatarPreco(produto.preco) }}</td>
            <td>
              <span :class="['tag', produto.status === 'ativo' ? 'tag--ok' : 'tag--inativo']">
                {{ produto.status === 'ativo' ? 'Ativo' : 'Inativo' }}
              </span>
            </td>
            <td>
              <div class="acoes-linha">
                <RouterLink
                  :to="`/produtos/${produto.id}`"
                  class="btn btn-secundario btn-pequeno">
                  Editar
                </RouterLink>
                <button
                  type="button"
                  class="btn btn-secundario btn-pequeno"
                  @click="excluir(produto)">
                  Excluir
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.topo {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.busca {
  display: flex;
  gap: 10px;
  margin-bottom: 16px;
}

.busca input {
  flex: 1;
  max-width: 340px;
}

.estado {
  text-align: center;
  color: var(--cor-texto-suave);
  padding: 24px;
}

.estado-erro {
  color: var(--cor-primaria-escura);
}

.acoes-linha {
  display: flex;
  gap: 6px;
}

.confirmacao {
  background: var(--cor-fundo-confirmacao);
  color: var(--cor-confirmacao);
  padding: 10px 14px;
  border-radius: var(--raio);
  margin-bottom: 16px;
}
</style>