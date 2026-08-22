const asyncHandler = require("../utils/asyncHandler")

const empresaService = require("../services/empresa.service")

// ======================================================
// LISTAR EMPRESAS
// ======================================================

const listar = asyncHandler(async (req, res) => {
  const empresas = await empresaService.listarEmpresas()

  res.json({
    sucesso: true,
    dados: empresas,
  })
})

// ======================================================
// BUSCAR EMPRESA
// ======================================================

const buscarPorId = asyncHandler(async (req, res) => {
  const empresa = await empresaService.buscarEmpresaPorId(
    req.params.id,
    req.user
  )

  res.json({
    sucesso: true,
    dados: empresa,
  })
})

// ======================================================
// CRIAR EMPRESA
// ======================================================

const criar = asyncHandler(async (req, res) => {
  const empresa = await empresaService.criarEmpresa(
    req.body
  )

  res.status(201).json({
    sucesso: true,
    dados: empresa,
  })
})

// ======================================================
// EXCLUIR EMPRESA
// ======================================================

const excluir = asyncHandler(async (req, res) => {
  await empresaService.excluirEmpresa(
    req.params.id
  )

  res.json({
    sucesso: true,
    mensagem: "Empresa excluida com sucesso.",
  })
})

// ======================================================
// BUSCAR INVESTIMENTO
// ======================================================

const buscarInvestimento = asyncHandler(async (req, res) => {
  const investimento =
    await empresaService.buscarInvestimento(
      req.params.id,
      req.user
    )

  res.json({
    sucesso: true,
    dados: investimento,
  })
})

// ======================================================
// ATUALIZAR INVESTIMENTO
// ======================================================

const atualizarInvestimento = asyncHandler(async (req, res) => {
  const investimento =
    await empresaService.atualizarInvestimento(
      req.params.id,
      req.body.valor,
      req.user
    )

  res.json({
    sucesso: true,
    dados: investimento,
  })
})

// ======================================================
// EXPORTS
// ======================================================

module.exports = {
  listar,
  buscarPorId,
  criar,
  excluir,
  buscarInvestimento,
  atualizarInvestimento,
}