const asyncHandler = require("../utils/asyncHandler")
const vendaService = require("../services/venda.service")

const criar = asyncHandler(async (req, res) => {
  const { empresaId, produtoId, produtoNome, quantidade, valor, formaPagamento } = req.body
  const venda = await vendaService.registrarVenda(
    { empresaId, produtoId, produtoNome, quantidade, valor, formaPagamento },
    req.user
  )
  res.status(201).json({ sucesso: true, dados: venda })
})

const listarPorEmpresa = asyncHandler(async (req, res) => {
  const { dataInicio, dataFim, formaPagamento } = req.query
  const vendas = await vendaService.listarVendasDaEmpresa(req.params.empresaId, req.user, {
    dataInicio,
    dataFim,
    formaPagamento,
  })
  res.json({ sucesso: true, dados: vendas })
})

const dashboard = asyncHandler(async (req, res) => {
  const dados = await vendaService.dashboardDaEmpresa(req.params.empresaId, req.user)
  res.json({ sucesso: true, dados })
})

module.exports = { criar, listarPorEmpresa, dashboard }
