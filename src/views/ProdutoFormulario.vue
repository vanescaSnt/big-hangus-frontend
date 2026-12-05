<script setup>
import { reactive, ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { consultarProduto, criarProduto, alterarProduto } from '../services/produtos'
import { listarIngredientes } from '../services/ingredientes'

const route = useRoute()
const router = useRouter()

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
const salvando = ref(false)

const errosDaReceita = computed(() =>
  Object.entries(erros.value)
    .filter(([campo]) => campo.startsWith('itens_receita'))
    .map(([, mensagem]) => mensagem)
)

const ingredientes = ref([])
const itensReceita = ref([])
const novoItem = reactive({ ingrediente_id: '', quantidade: '' })
const erroDoItem = ref('')
const unidadeSelecionada = computed(
  () => ingredientes.value.find((i) => i.id === novoItem.ingrediente_id)?.unidade_medida ?? ''
)

async function carregarProduto() {
  carregando.value = true
  try {
    const produto = await consultarProduto(id)
    formulario.nome = produto.nome
    formulario.descricao = produto.descricao ?? ''
    formulario.preco = produto.preco
    formulario.categoria = produto.categoria
    formulario.status = produto.status
    itensReceita.value = produto.itens_receita.map((item) => ({
      ingrediente_id: item.ingrediente.id,
      nome: item.ingrediente.nome,
      unidade_medida: item.ingrediente.unidade_medida,
      quantidade: Number(item.quantidade),
    }))
  } catch (erro) {
    mensagemDeErro.value = erro.message
  } finally {
    carregando.value = false
  }
}

async function carregarIngredientes() {
  try {
    ingredientes.value = await listarIngredientes()
  } catch (erro) {
    mensagemDeErro.value = erro.message
  }
}

onMounted(() => {
  carregarIngredientes()
  if (editando) carregarProduto()
})

function formatarNumero(valor) {
  return Number(valor).toLocaleString('pt-BR')
}

function adicionarItem() {
  erroDoItem.value = ''

  const ingrediente = ingredientes.value.find((i) => i.id === novoItem.ingrediente_id)
  const quantidade = Number(novoItem.quantidade)

  if (!ingrediente) {
    erroDoItem.value = 'Escolha um ingrediente.'
    return
  }
  if (!(quantidade > 0)) {
    erroDoItem.value = 'A quantidade deve ser maior que zero.'
    return
  }
  if (itensReceita.value.some((item) => item.ingrediente_id === ingrediente.id)) {
    erroDoItem.value = 'Este ingrediente já está na receita.'
    return
  }

  itensReceita.value.push({
    ingrediente_id: ingrediente.id,
    nome: ingrediente.nome,
    unidade_medida: ingrediente.unidade_medida,
    quantidade,
  })
  novoItem.ingrediente_id = ''
  novoItem.quantidade = ''
}

function removerItem(ingredienteId) {
  itensReceita.value = itensReceita.value.filter((item) => item.ingrediente_id !== ingredienteId)
}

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

  if (itensReceita.value.length === 0) {
    resultado.itens_receita = 'Adicione pelo menos um ingrediente à receita.'
  }

  return resultado
}

// transforma o que está no formulário no formato que a API espera
function montarDados() {
  return {
    nome: formulario.nome.trim(),
    descricao: formulario.descricao.trim() || null, // descrição é opcional
    preco: Number(formulario.preco),
    categoria: formulario.categoria.trim(),
    status: formulario.status,
    itens_receita: itensReceita.value.map((item) => ({
      ingrediente_id: item.ingrediente_id,
      quantidade: item.quantidade,
    })),
  }
}

async function salvar() {
  mensagemDeErro.value = ''

  erros.value = validar()
  if (Object.keys(erros.value).length > 0) return

  salvando.value = true
  try {
    const dados = montarDados()
    if (editando) {
      await alterarProduto(id, dados)
    } else {
      await criarProduto(dados)
    }
    router.push({
      path: '/produtos',
      query: { salvo: editando ? 'alterado' : 'criado' },
    })
  } catch (erro) {
    if (erro.status === 422) {
      erros.value = erro.errosPorCampo
      mensagemDeErro.value = erro.errosPorCampo.geral ?? erro.message
    } else {
      mensagemDeErro.value = erro.message
    }
  } finally {
    salvando.value = false
  }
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

      <fieldset class="receita">
        <legend>Receita</legend>

        <div class="receita-novo">
          <div class="campo">
            <label for="ingrediente">Ingrediente</label>
            <select id="ingrediente" v-model="novoItem.ingrediente_id">
              <option value="">Selecione</option>
              <option
                v-for="ingrediente in ingredientes"
                :key="ingrediente.id"
                :value="ingrediente.id"
              >
                {{ ingrediente.nome }}
              </option>
            </select>
          </div>

          <div class="campo">
            <label for="quantidade">
              Quantidade{{ unidadeSelecionada ? ` (${unidadeSelecionada})` : '' }}
            </label>
            <input
              id="quantidade"
              v-model="novoItem.quantidade"
              type="number"
              step="0.001"
              min="0"
              @keydown.enter.prevent="adicionarItem"
            />
          </div>

          <button type="button" class="btn btn-secundario" @click="adicionarItem">
            Adicionar
          </button>
        </div>

        <p v-if="erroDoItem" class="erro">{{ erroDoItem }}</p>

        <p v-if="itensReceita.length === 0" class="receita-vazia">
          Nenhum ingrediente adicionado.
        </p>

        <div v-else class="tabela">
          <table>
            <thead>
              <tr>
                <th>Ingrediente</th>
                <th>Quantidade</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="item in itensReceita" :key="item.ingrediente_id">
                <td>{{ item.nome }}</td>
                <td>{{ formatarNumero(item.quantidade) }} {{ item.unidade_medida }}</td>
                <td>
                  <button
                    type="button"
                    class="btn btn-secundario btn-pequeno"
                    @click="removerItem(item.ingrediente_id)">
                    Remover
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p v-for="mensagem in errosDaReceita" :key="mensagem" class="erro">
          {{ mensagem }}
        </p>
      </fieldset>

      <div class="acoes">
        <button type="submit" class="btn" :disabled="salvando">
          {{ salvando ? 'Salvando...' : 'Salvar' }}
        </button>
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

.receita {
  border: 1px solid var(--cor-borda);
  border-radius: var(--raio);
  padding: 16px;
  margin-bottom: 16px;
}

.receita legend {
  padding: 0 8px;
  font-weight: 700;
}

.receita-novo {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 12px;
  margin-bottom: 12px;
}

.receita-novo .campo {
  flex: 1;
  min-width: 180px;
  margin-bottom: 0;
}

.receita-vazia {
  color: var(--cor-texto-suave);
}
</style>