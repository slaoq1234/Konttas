// Monta a clausula de filtro por periodo (created_at) usada nos
// endpoints de vendas que aceitam dataInicio/dataFim (YYYY-MM-DD).
function periodoWhere(dataInicio, dataFim) {
  if (!dataInicio && !dataFim) return {}

  const createdAt = {}
  if (dataInicio) createdAt.gte = new Date(`${dataInicio}T00:00:00`)
  if (dataFim) createdAt.lte = new Date(`${dataFim}T23:59:59.999`)

  return { createdAt }
}

module.exports = { periodoWhere }
