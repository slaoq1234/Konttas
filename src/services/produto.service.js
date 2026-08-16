const { prisma } = require("../config/database")
const AppError = require("../utils/AppError")
const { serializeProduto } = require("../utils/serializers")

// STUDENT so pode mexer na propria empresa. TEACHER pode apenas visualizar
// (nao pode criar/excluir produtos — isso e responsabilidade do lider).
function verificarAcessoEmpresa(requester, empresaId, { somenteStudent = false } = {}) {
  const empresaIdNum = Number(empresaId)

  if (requester.tipo === "TEACHER") {
    if (somenteStudent) {
      throw new AppError("Apenas o lider da empresa pode realizar esta acao.", 403)
    }
    return
  }

  if (requester.tipo === "STUDENT") {
    if (requester.empresaId !== empresaIdNum) {
      throw new AppError("Voce nao tem permissao para acessar esta empresa.", 403)
    }
    return
  }

  throw new AppError("Acesso nao autorizado.", 403)
}

async function criarProduto({ empresaId, nome, preco }, requester) {
  verificarAcessoEmpresa(requester, empresaId, { somenteStudent: true })

  if (!nome?.trim()) throw new AppError("Informe o nome do produto.", 400)
  const precoNumero = Number(preco)
  if (!precoNumero || precoNumero <= 0) throw new AppError("Informe um preco valido.", 400)

  const empresa = await prisma.empresa.findUnique({ where: { id: BigInt(empresaId) } })
  if (!empresa) throw new AppError("Empresa nao encontrada.", 404)

  const duplicado = await prisma.produto.findFirst({
    where: { empresaId: empresa.id, nome: { equals: nome.trim(), mode: "insensitive" } },
  })
  if (duplicado) throw new AppError("Ja existe um produto com esse nome no estoque.", 409)

  const produto = await prisma.produto.create({
    data: { empresaId: empresa.id, nome: nome.trim(), preco: precoNumero },
  })
  return serializeProduto(produto)
}

async function listarProdutosDaEmpresa(empresaId, requester) {
  verificarAcessoEmpresa(requester, empresaId)

  const empresa = await prisma.empresa.findUnique({ where: { id: BigInt(empresaId) } })
  if (!empresa) throw new AppError("Empresa nao encontrada.", 404)

  const produtos = await prisma.produto.findMany({
    where: { empresaId: BigInt(empresaId) },
    orderBy: { nome: "asc" },
  })
  return produtos.map(serializeProduto)
}

async function buscarProdutoPorId(id, requester) {
  const produto = await prisma.produto.findUnique({ where: { id: BigInt(id) } })
  if (!produto) throw new AppError("Produto nao encontrado.", 404)

  verificarAcessoEmpresa(requester, Number(produto.empresaId))
  return serializeProduto(produto)
}

async function excluirProduto(id, requester) {
  const produto = await prisma.produto.findUnique({ where: { id: BigInt(id) } })
  if (!produto) throw new AppError("Produto nao encontrado.", 404)

  verificarAcessoEmpresa(requester, Number(produto.empresaId), { somenteStudent: true })

  await prisma.produto.delete({ where: { id: BigInt(id) } })
  return true
}

module.exports = { criarProduto, listarProdutosDaEmpresa, buscarProdutoPorId, excluirProduto }
