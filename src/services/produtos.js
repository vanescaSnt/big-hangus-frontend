import { requisitar } from './api'

const MENSAGENS_PADRAO = {
  404: 'Produto não encontrado.',
}

export function listarProdutos({ nome, categoria, status } = {}) {
  const parametros = new URLSearchParams()
  if (nome) parametros.set('nome', nome)
  if (categoria) parametros.set('categoria', categoria)
  if (status) parametros.set('status', status)

  const consulta = parametros.toString()
  const caminho = consulta ? `/produtos?${consulta}` : '/produtos'
  return requisitar('GET', caminho, undefined, MENSAGENS_PADRAO)
}