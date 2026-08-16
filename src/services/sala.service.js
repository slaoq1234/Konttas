const { prisma } = require("../config/database")
const AppError = require("../utils/AppError")
const { generateRoomCode } = require("../utils/generateRoomCode")
const { periodoWhere } = require("../utils/period")
const { serializeSala, serializeEmpresa, serializeVenda } = require("../utils/serializers")
const { buildDashboardMetrics } = require("./dashboard.service")

async function criarSala({ nome }) {
  if (!nome?.trim()) throw new AppError("Informe o nome da sala.", 400)

  let codigo
  let tentativas = 0
  do {
    codigo = generateRoomCode()
    tentativas++
    if (tentativas > 20) {
      throw new AppError("Nao foi possivel gerar um codigo unico. Tente novamente.", 500)
    }
  } while (await prisma.sala.findUnique({ where: { codigo } }))

  const sala = await prisma.sala.create({ data: { nome: nome.trim(), codigo } })
  return serializeSala(sala, 0)
}

async function listarSalas() {
  const salas = await prisma.sala.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { empresas: true } } },
  })
  return salas.map((sala) => serializeSala(sala, sala._count.empresas))
}

async function buscarSalaPorId(id) {
  const sala = await prisma.sala.findUnique({
    where: { id: BigInt(id) },
    include: { _count: { select: { empresas: true } } },
  })
  if (!sala) throw new AppError("Sala nao encontrada.", 404)
  return serializeSala(sala, sala._count.empresas)
}

async function listarEmpresasDaSala(id) {
  await garantirSalaExiste(id)
  const empresas = await prisma.empresa.findMany({
    where: { salaId: BigInt(id) },
    orderBy: { nome: "asc" },
  })
  return empresas.map(serializeEmpresa)
}

async function listarVendasDaSala(id, { dataInicio, dataFim }) {
  await garantirSalaExiste(id)

  const empresas = await prisma.empresa.findMany({
    where: { salaId: BigInt(id) },
    select: { id: true },
  })
  const empresaIds = empresas.map((e) => e.id)

  const vendas = await prisma.venda.findMany({
    where: { empresaId: { in: empresaIds }, ...periodoWhere(dataInicio, dataFim) },
    orderBy: { createdAt: "desc" },
  })

  return vendas.map(serializeVenda)
}

async function dashboardDaSala(id) {
  await garantirSalaExiste(id)

  const empresas = await prisma.empresa.findMany({
    where: { salaId: BigInt(id) },
    select: { id: true },
  })
  const empresaIds = empresas.map((e) => e.id)

  const vendas = await prisma.venda.findMany({ where: { empresaId: { in: empresaIds } } })

  return buildDashboardMetrics(vendas)
}

async function excluirSala(id) {
  await garantirSalaExiste(id)
  // ON DELETE CASCADE no banco cuida de empresas/usuarios/produtos/vendas dependentes.
  await prisma.sala.delete({ where: { id: BigInt(id) } })
  return true
}

async function garantirSalaExiste(id) {
  const sala = await prisma.sala.findUnique({ where: { id: BigInt(id) } })
  if (!sala) throw new AppError("Sala nao encontrada.", 404)
  return sala
}

module.exports = {
  criarSala,
  listarSalas,
  buscarSalaPorId,
  listarEmpresasDaSala,
  listarVendasDaSala,
  dashboardDaSala,
  excluirSala,
}
