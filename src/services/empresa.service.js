const { prisma } = require("../config/database")
const AppError = require("../utils/AppError")
const { serializeEmpresa } = require("../utils/serializers")

async function listarEmpresas() {
  const empresas = await prisma.empresa.findMany({
    orderBy: { nome: "asc" },
    include: { sala: true },
  })
  return empresas.map((empresa) => ({
    ...serializeEmpresa(empresa),
    sala: { id: Number(empresa.sala.id), nome: empresa.sala.nome, codigo: empresa.sala.codigo },
  }))
}

async function buscarEmpresaPorId(id, requester) {
  const empresa = await prisma.empresa.findUnique({ where: { id: BigInt(id) } })
  if (!empresa) throw new AppError("Empresa nao encontrada.", 404)

  if (requester.tipo === "STUDENT" && requester.empresaId !== Number(empresa.id)) {
    throw new AppError("Voce nao tem permissao para acessar esta empresa.", 403)
  }

  return serializeEmpresa(empresa)
}

async function criarEmpresa({ nome, salaId }) {
  if (!nome?.trim() || !salaId) throw new AppError("Informe nome e salaId.", 400)

  const sala = await prisma.sala.findUnique({ where: { id: BigInt(salaId) } })
  if (!sala) throw new AppError("Sala nao encontrada.", 404)

  const empresa = await prisma.empresa.create({ data: { nome: nome.trim(), salaId: sala.id } })
  return serializeEmpresa(empresa)
}

async function excluirEmpresa(id) {
  const empresa = await prisma.empresa.findUnique({ where: { id: BigInt(id) } })
  if (!empresa) throw new AppError("Empresa nao encontrada.", 404)

  // ON DELETE CASCADE no banco cuida de usuarios/produtos/vendas dependentes.
  await prisma.empresa.delete({ where: { id: BigInt(id) } })
  return true
}

module.exports = { listarEmpresas, buscarEmpresaPorId, criarEmpresa, excluirEmpresa }
