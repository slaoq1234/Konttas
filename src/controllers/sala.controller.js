const asyncHandler = require("../utils/asyncHandler")
const salaService = require("../services/sala.service")

const criar = asyncHandler(async (req, res) => {
  const sala = await salaService.criarSala(req.body)
  res.status(201).json({ sucesso: true, dados: sala })
})

const listar = asyncHandler(async (req, res) => {
  const salas = await salaService.listarSalas()
  res.json({ sucesso: true, dados: salas })
})

const buscarPorId = asyncHandler(async (req, res) => {
  const sala = await salaService.buscarSalaPorId(req.params.id)
  res.json({ sucesso: true, dados: sala })
})

const empresasDaSala = asyncHandler(async (req, res) => {
  const empresas = await salaService.listarEmpresasDaSala(req.params.id)
  res.json({ sucesso: true, dados: empresas })
})

const vendasDaSala = asyncHandler(async (req, res) => {
  const { dataInicio, dataFim } = req.query
  const vendas = await salaService.listarVendasDaSala(req.params.id, { dataInicio, dataFim })
  res.json({ sucesso: true, dados: vendas })
})

const dashboardDaSala = asyncHandler(async (req, res) => {
  const dashboard = await salaService.dashboardDaSala(req.params.id)
  res.json({ sucesso: true, dados: dashboard })
})

const excluir = asyncHandler(async (req, res) => {
  await salaService.excluirSala(req.params.id)
  res.json({ sucesso: true, mensagem: "Sala excluida com sucesso." })
})

module.exports = { criar, listar, buscarPorId, empresasDaSala, vendasDaSala, dashboardDaSala, excluir }
