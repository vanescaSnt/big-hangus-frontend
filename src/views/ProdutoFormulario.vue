<script setup>
import { reactive, ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { consultarProduto } from '../services/produtos'

const route = useRoute()

const id = route.params.id
const editando = Boolean(id)

const formulario = reactive({
  nome: '',
  descricao: '',
  preco: '',
  categoria: '',
  status: 'ativo',
})

const erros = ref({})
const mensagemDeErro = ref('')
const carregando = ref(false)

async function carregarProduto() {
  carregando.value = true
  try {
    const produto = await consultarProduto(id)
    formulario.nome = produto.nome
    formulario.descricao = produto.descricao ?? ''
    formulario.preco = produto.preco
    formulario.categoria = produto.categoria
    formulario.status = produto.status
  } catch (erro) {
    mensagemDeErro.value = erro.message
  } finally {
    carregando.value = false
  }
}

onMounted(() => {
  if (editando) carregarProduto()
})

function validar() {
  const resultado = {}

  if (!formulario.nome.trim()) {
    resultado.nome = 'Informe o nome.'
  }

  if (!formulario.categoria.trim()) {
    resultado.categoria = 'Informe a categoria.'
  }

  if (formulario.preco === '' || formulario.preco === null) {
    resultado.preco = 'Campo obrigatório.'
  } else if (Number(formulario.preco) < 0) {
    resultado.preco = 'O valor não pode ser negativo.'
  }

  return resultado
}

function salvar() {
  mensagemDeErro.value = ''
  erros.value = validar()
  if (Object.keys(erros.value).length > 0) return

}
</script>

<template>
  <h1>{{ editando ? 'Editar produto' : 'Novo produto' }}</h1>

  <div class="card">
    <p v-if="carregando" class="aviso">Carregando...</p>

    <form v-else novalidate @submit.prevent="salvar">
      <p v-if="mensagemDeErro" class="aviso aviso-erro">{{ mensagemDeErro }}</p>

      <div class="campo">
        <label for="nome">Nome</label>
        <input id="nome" v-model="formulario.nome" type="text" maxlength="100" />
        <p v-if="erros.nome" class="erro">{{ erros.nome }}</p>
      </div>

      <div class="campo">
        <label for="descricao">Descrição (opcional)</label>
        <input id="descricao" v-model="formulario.descricao" type="text" maxlength="255" />
        <p v-if="erros.descricao" class="erro">{{ erros.descricao }}</p>
      </div>

      <div class="campo">
        <label for="preco">Preço (R$)</label>
        <input id="preco" v-model="formulario.preco" type="number" step="0.01" min="0" />
        <p v-if="erros.preco" class="erro">{{ erros.preco }}</p>
      </div>

      <div class="campo">
        <label for="categoria">Categoria</label>
        <input id="categoria" v-model="formulario.categoria" type="text" maxlength="50" />
        <p v-if="erros.categoria" class="erro">{{ erros.categoria }}</p>
      </div>

      <div class="campo">
        <label for="status">Status</label>
        <select id="status" v-model="formulario.status">
          <option value="ativo">Ativo</option>
          <option value="inativo">Inativo</option>
        </select>
        <p v-if="erros.status" class="erro">{{ erros.status }}</p>
      </div>

      <div class="acoes">
        <button type="submit" class="btn">Salvar</button>
        <RouterLink to="/produtos" class="btn btn-secundario">Cancelar</RouterLink>
      </div>
    </form>
  </div>
</template>

<style scoped>
h1 {
  margin-bottom: 16px;
}

.campo {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-bottom: 16px;
  max-width: 420px;
}

.erro {
  color: var(--cor-primaria-escura);
  font-size: 14px;
}

.aviso {
  padding: 12px 0;
  color: var(--cor-texto-suave);
}

.aviso-erro {
  color: var(--cor-primaria-escura);
}

.acoes {
  display: flex;
  gap: 10px;
  margin-top: 8px;
}
</style>