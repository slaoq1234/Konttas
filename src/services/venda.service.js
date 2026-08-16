const { prisma } = require("../config/database")
const AppError = require("../utils/AppError")
const { periodoWhere } = require("../utils/period")
const { serializeVenda } = require("../utils/serializers")
const { buildDashboardMetrics } = require("./dashboard.service")

const FORMAS_PAGAMENTO = ["Pix", "Dinheiro", "Crédito", "Débito"]

function verificarAcesso(requester, empresaId) {
  const empresaIdNum = Number(empresaId)
  if (requester.tipo === "TEACHER") return
  if (requester.tipo === "STUDENT" && requester.empresaId === empresaIdNum) return
  throw new AppError("Voce nao tem permissao para acessar esta empresa.", 403)
}

async function registrarVenda({ empresaId, produtoId, produtoNome, quantidade, valor, formaPagamento }, requester) {
  if (requester.tipo !== "STUDENT") {
    throw new AppError("Apenas o lider da empresa pode registrar vendas.", 403)
  }
  if (requester.empresaId !== Number(empresaId)) {
    throw new AppError("Voce nao tem permissao para vender por esta empresa.", 403)
  }

  const qtd = Number(quantidade) || 1
  if (qtd <= 0) throw new AppError("Quantidade invalida.", 400)

  const valorNumero = Number(valor)
  if (valorNumero === undefined || valorNumero === null || Number.isNaN(valorNumero) || valorNumero < 0) {
    throw new AppError("Valor invalido.", 400)
  }

  if (!FORMAS_PAGAMENTO.includes(formaPagamento)) {
    throw new AppError(`Forma de pagamento invalida. Use uma das opcoes: ${FORMAS_PAGAMENTO.join(", ")}.`, 400)
  }

  let produto = null
  if (produtoId) {
    produto = await prisma.produto.findUnique({ where: { id: BigInt(produtoId) } })
    if (!produto || Number(produto.empresaId) !== Number(empresaId)) {
      throw new AppError("Produto nao pertence a esta empresa.", 400)
    }
  } else if (!produtoNome?.trim()) {
    throw new AppError("Informe produtoId ou produtoNome.", 400)
  }

  const venda = await prisma.venda.create({
    data: {
      empresaId: BigInt(empresaId),
      produtoId: produto ? produto.id : null,
      produtoNome: produto ? produto.nome : produtoNome.trim(),
      quantidade: qtd,
      valor: valorNumero,
      formaPagamento,
    },
  })

  return serializeVenda(venda)
}

async function listarVendasDaEmpresa(empresaId, requester, { dataInicio, dataFim, formaPagamento }) {
  verificarAcesso(requester, empresaId)

  const empresa = await prisma.empresa.findUnique({ where: { id: BigInt(empresaId) } })
  if (!empresa) throw new AppError("Empresa nao encontrada.", 404)

  const where = { empresaId: BigInt(empresaId), ...periodoWhere(dataInicio, dataFim) }
  if (formaPagamento) where.formaPagamento = formaPagamento

  const vendas = await prisma.venda.findMany({ where, orderBy: { createdAt: "desc" } })
  return vendas.map(serializeVenda)
}

async function dashboardDaEmpresa(empresaId, requester) {
  verificarAcesso(requester, empresaId)

  const empresa = await prisma.empresa.findUnique({ where: { id: BigInt(empresaId) } })
  if (!empresa) throw new AppError("Empresa nao encontrada.", 404)

  const [vendas, produtosAtivos] = await Promise.all([
    prisma.venda.findMany({ where: { empresaId: BigInt(empresaId) } }),
    prisma.produto.count({ where: { empresaId: BigInt(empresaId) } }),
  ])

  return { ...buildDashboardMetrics(vendas), produtosAtivos }
}

module.exports = { registrarVenda, listarVendasDaEmpresa, dashboardDaEmpresa }
