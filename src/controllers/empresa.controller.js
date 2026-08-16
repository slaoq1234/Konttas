const asyncHandler = require("../utils/asyncHandler")
const empresaService = require("../services/empresa.service")

const listar = asyncHandler(async (req, res) => {
  const empresas = await empresaService.listarEmpresas()
  res.json({ sucesso: true, dados: empresas })
})

const buscarPorId = asyncHandler(async (req, res) => {
  const empresa = await empresaService.buscarEmpresaPorId(req.params.id, req.user)
  res.json({ sucesso: true, dados: empresa })
})

const criar = asyncHandler(async (req, res) => {
  const empresa = await empresaService.criarEmpresa(req.body)
  res.status(201).json({ sucesso: true, dados: empresa })
})

const excluir = asyncHandler(async (req, res) => {
  await empresaService.excluirEmpresa(req.params.id)
  res.json({ sucesso: true, mensagem: "Empresa excluida com sucesso." })
})

module.exports = { listar, buscarPorId, criar, excluir }
