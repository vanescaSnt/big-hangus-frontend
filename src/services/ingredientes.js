import { API_URL } from './api'
import { requisitar as requisitarApi, ApiError } from './api'

const MENSAGENS_PADRAO = {
  404: 'Ingrediente não encontrado.',
  409: 'O nome já existe ou o ingrediente está em uso.',
}

export { ApiError }

function requisitar(metodo, caminho, dados) {
  return requisitarApi(metodo, caminho, dados, MENSAGENS_PADRAO)
}

export function listarIngredientes({ nome, emBaixa } = {}) {
  const parametros = new URLSearchParams()
  if (nome) parametros.set('nome', nome)
  if (emBaixa) parametros.set('em_baixa', 'true')

  const consulta = parametros.toString()
  const caminho = consulta ? `/ingredientes?${consulta}` : '/ingredientes'
  return requisitar('GET', caminho)
}

export function consultarIngrediente(id) {
  return requisitar('GET', `/ingredientes/${id}`)
}

export function criarIngrediente(dados) {
  return requisitar('POST', '/ingredientes', dados)
}

export function alterarIngrediente(id, dados) {
  return requisitar('PUT', `/ingredientes/${id}`, dados)
}

export function excluirIngrediente(id) {
  return requisitar('DELETE', `/ingredientes/${id}`)
}