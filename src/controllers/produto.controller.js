const asyncHandler = require("../utils/asyncHandler")
const produtoService = require("../services/produto.service")

const criar = asyncHandler(async (req, res) => {
  const { empresaId } = req.params
  const { nome, preco } = req.body
  const produto = await produtoService.criarProduto({ empresaId, nome, preco }, req.user)
  res.status(201).json({ sucesso: true, dados: produto })
})

const listarPorEmpresa = asyncHandler(async (req, res) => {
  const produtos = await produtoService.listarProdutosDaEmpresa(req.params.empresaId, req.user)
  res.json({ sucesso: true, dados: produtos })
})

const buscarPorId = asyncHandler(async (req, res) => {
  const produto = await produtoService.buscarProdutoPorId(req.params.id, req.user)
  res.json({ sucesso: true, dados: produto })
})

const excluir = asyncHandler(async (req, res) => {
  await produtoService.excluirProduto(req.params.id, req.user)
  res.json({ sucesso: true, mensagem: "Produto excluido com sucesso." })
})

module.exports = { criar, listarPorEmpresa, buscarPorId, excluir }
