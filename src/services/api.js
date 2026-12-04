const URL_DO_SERVIDOR = import.meta.env.VITE_API_URL ?? 'http://localhost:8000'

export const API_URL = `${URL_DO_SERVIDOR}/api/v1`

export class ApiError extends Error {
  constructor(status, mensagem, errosPorCampo = {}) {
    super(mensagem)
    this.status = status
    this.errosPorCampo = errosPorCampo
  }
}

function criarErroDaResposta(status, corpoDaResposta, mensagensPadrao) {
  const detalhes = corpoDaResposta?.detail

  if (status === 422 && Array.isArray(detalhes)) {
    const errosPorCampo = {}
    for (const detalhe of detalhes) {
      const campo = detalhe.loc[detalhe.loc.length - 1]
      errosPorCampo[campo] = detalhe.msg
    }
    return new ApiError(status, 'Há campos inválidos no formulário.', errosPorCampo)
  }

  // se o backend enviou uma mensagem em texto, usamos ela
  if (typeof detalhes === 'string') return new ApiError(status, detalhes)

  return new ApiError(status, mensagensPadrao[status] ?? 'Erro inesperado. Tente novamente.')
}

// mensagens padrao pra quando a API não envia uma explicação em texto
export async function requisitar(metodo, caminho, dados, mensagensPadrao = {}) {
  let resposta
  try {
    resposta = await fetch(`${API_URL}${caminho}`, {
      method: metodo,
      headers: { 'Content-Type': 'application/json' },
      body: dados ? JSON.stringify(dados) : undefined,
    })
  } catch {
    throw new ApiError(0, 'Não foi possível conectar ao servidor.')
  }

  if (resposta.status === 204) return null

  const corpoDaResposta = await resposta.json().catch(() => null)
  if (!resposta.ok) throw criarErroDaResposta(resposta.status, corpoDaResposta, mensagensPadrao)
  return corpoDaResposta
}