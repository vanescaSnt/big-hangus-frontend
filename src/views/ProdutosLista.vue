<script setup>
import { ref } from 'vue'

// dados de exemplo que vão ser substituídos pelos dados da API depois
const produtos = ref([
  { id: 1, nome: 'X-Bacon Big Hangus', descricao: 'Pão, carne, cheddar e bacon', preco: 29.9, categoria: 'Lanches', status: 'ativo' },
  { id: 2, nome: 'Batata frita', descricao: 'Porção individual', preco: 14.9, categoria: 'Acompanhamentos', status: 'ativo' },
  { id: 3, nome: 'Refrigerante lata', descricao: null, preco: 6, categoria: 'Bebidas', status: 'ativo' },
  { id: 4, nome: 'Milkshake de chocolate', descricao: 'Sazonal', preco: 16, categoria: 'Sobremesas', status: 'inativo' },
])

const busca = ref('')

function formatarPreco(valor) {
  return Number(valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}
</script>

<template>
  <div class="topo">
    <h1>Produtos</h1>
    <button type="button" class="btn">Novo produto</button>
  </div>

  <div class="card">
    <form class="busca" @submit.prevent>
      <input v-model="busca" type="search" placeholder="Buscar produto por nome" />
      <button type="submit" class="btn">Buscar</button>
    </form>

    <p v-if="produtos.length === 0" class="estado">Nenhum produto encontrado.</p>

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
              <span :class="['tag', produto.status === 'ativo' ? 'tag-ok' : 'tag-inativo']">
                {{ produto.status === 'ativo' ? 'Ativo' : 'Inativo' }}
              </span>
            </td>
            <td>
              <div class="acoes-linha">
                <button type="button" class="btn btn-secundario btn-pequeno">Editar</button>
                <button type="button" class="btn btn-secundario btn-pequeno">Excluir</button>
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

.acoes-linha {
  display: flex;
  gap: 6px;
}
</style>