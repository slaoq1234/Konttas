// Calculos de dashboard a partir de uma lista de vendas ja carregada do banco.
// Usado tanto pelo dashboard da sala (agregando varias empresas) quanto pelo
// dashboard de uma empresa especifica.

const MAPA_PAGAMENTO = {
  Pix: "pix",
  Dinheiro: "dinheiro",
  "Crédito": "credito",
  "Débito": "debito",
}

function round2(n) {
  return Math.round(n * 100) / 100
}

function buildDashboardMetrics(vendas) {
  const now = new Date()
  const inicioHoje = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const inicioSemana = new Date(inicioHoje)
  inicioSemana.setDate(inicioSemana.getDate() - 6)
  const inicioMes = new Date(inicioHoje)
  inicioMes.setDate(inicioMes.getDate() - 29)

  let faturamentoHoje = 0
  let faturamentoSemana = 0
  let faturamentoMes = 0
  const porHora = Array.from({ length: 24 }, () => 0)
  const pagamentos = { pix: 0, dinheiro: 0, credito: 0, debito: 0 }

  vendas.forEach((venda) => {
    const valor = Number(venda.valor)
    const data = new Date(venda.createdAt)

    if (data >= inicioHoje) faturamentoHoje += valor
    if (data >= inicioSemana) faturamentoSemana += valor
    if (data >= inicioMes) faturamentoMes += valor

    porHora[data.getHours()] += valor

    const chave = MAPA_PAGAMENTO[venda.formaPagamento]
    if (chave) pagamentos[chave] += valor
  })

  const pedidos = vendas.length
  const somaTotal = vendas.reduce((acc, v) => acc + Number(v.valor), 0)
  const ticketMedio = pedidos > 0 ? somaTotal / pedidos : 0

  return {
    faturamentoHoje: round2(faturamentoHoje),
    faturamentoSemana: round2(faturamentoSemana),
    faturamentoMes: round2(faturamentoMes),
    pedidos,
    ticketMedio: round2(ticketMedio),
    vendasPorHora: porHora
      .map((valor, hora) => ({ hora, valor: round2(valor) }))
      .filter((item) => item.valor > 0),
    pagamentos: {
      pix: round2(pagamentos.pix),
      dinheiro: round2(pagamentos.dinheiro),
      credito: round2(pagamentos.credito),
      debito: round2(pagamentos.debito),
    },
  }
}

module.exports = { buildDashboardMetrics }
