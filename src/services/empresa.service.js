const { prisma } = require("../config/database")

const AppError = require("../utils/AppError")

const { serializeEmpresa } = require("../utils/serializers")

// ======================================================
// LISTAR EMPRESAS
// ======================================================

async function listarEmpresas() {
  const empresas = await prisma.empresa.findMany({
    orderBy: {
      nome: "asc",
    },

    include: {
      sala: true,
    },
  })

  return empresas.map((empresa) => ({
    ...serializeEmpresa(empresa),

    sala: {
      id: Number(empresa.sala.id),
      nome: empresa.sala.nome,
      codigo: empresa.sala.codigo,
    },
  }))
}

// ======================================================
// BUSCAR EMPRESA POR ID
// ======================================================

async function buscarEmpresaPorId(id, requester) {
  const empresa = await prisma.empresa.findUnique({
    where: {
      id: BigInt(id),
    },
  })

  if (!empresa) {
    throw new AppError(
      "Empresa nao encontrada.",
      404
    )
  }

  // STUDENT só pode acessar a própria empresa
  if (
    requester.tipo === "STUDENT" &&
    requester.empresaId !== Number(empresa.id)
  ) {
    throw new AppError(
      "Voce nao tem permissao para acessar esta empresa.",
      403
    )
  }

  return serializeEmpresa(empresa)
}

// ======================================================
// CRIAR EMPRESA
// ======================================================

async function criarEmpresa({
  nome,
  salaId,
  investimentoInicial = 0,
}) {
  if (!nome?.trim() || !salaId) {
    throw new AppError(
      "Informe nome e salaId.",
      400
    )
  }

  const sala = await prisma.sala.findUnique({
    where: {
      id: BigInt(salaId),
    },
  })

  if (!sala) {
    throw new AppError(
      "Sala nao encontrada.",
      404
    )
  }

  const investimento = Number(investimentoInicial)

  if (
    !Number.isFinite(investimento) ||
    investimento < 0
  ) {
    throw new AppError(
      "Investimento inicial invalido.",
      400
    )
  }

  const empresa = await prisma.empresa.create({
    data: {
      nome: nome.trim(),
      salaId: sala.id,
      investimentoInicial: investimento,
    },
  })

  return serializeEmpresa(empresa)
}

// ======================================================
// BUSCAR INVESTIMENTO
// ======================================================

async function buscarInvestimento(id, requester) {
  const empresa = await prisma.empresa.findUnique({
    where: {
      id: BigInt(id),
    },

    select: {
      id: true,
      nome: true,
      investimentoInicial: true,
    },
  })

  if (!empresa) {
    throw new AppError(
      "Empresa nao encontrada.",
      404
    )
  }

  // STUDENT só pode consultar
  // o investimento da própria empresa
  if (
    requester.tipo === "STUDENT" &&
    requester.empresaId !== Number(empresa.id)
  ) {
    throw new AppError(
      "Voce nao tem permissao para acessar esta empresa.",
      403
    )
  }

  return {
    empresaId: Number(empresa.id),

    empresaNome: empresa.nome,

    investimentoInicial: Number(
      empresa.investimentoInicial
    ),
  }
}

// ======================================================
// ATUALIZAR INVESTIMENTO
// ======================================================

async function atualizarInvestimento(
  id,
  valor,
  requester
) {
  const empresaId = BigInt(id)

  const empresa = await prisma.empresa.findUnique({
    where: {
      id: empresaId,
    },

    select: {
      id: true,
      nome: true,
      investimentoInicial: true,
    },
  })

  if (!empresa) {
    throw new AppError(
      "Empresa nao encontrada.",
      404
    )
  }

  // STUDENT só pode alterar
  // o investimento da própria empresa
  if (
    requester.tipo === "STUDENT" &&
    requester.empresaId !== Number(empresa.id)
  ) {
    throw new AppError(
      "Voce nao tem permissao para alterar esta empresa.",
      403
    )
  }

  const investimento = Number(valor)

  if (
    !Number.isFinite(investimento) ||
    investimento < 0
  ) {
    throw new AppError(
      "Informe um valor de investimento valido.",
      400
    )
  }

  const atualizada = await prisma.empresa.update({
    where: {
      id: empresaId,
    },

    data: {
      investimentoInicial: investimento,
    },

    select: {
      id: true,
      nome: true,
      investimentoInicial: true,
    },
  })

  return {
    empresaId: Number(atualizada.id),

    empresaNome: atualizada.nome,

    investimentoInicial: Number(
      atualizada.investimentoInicial
    ),
  }
}

// ======================================================
// EXCLUIR EMPRESA
// ======================================================

async function excluirEmpresa(id) {
  const empresa = await prisma.empresa.findUnique({
    where: {
      id: BigInt(id),
    },
  })

  if (!empresa) {
    throw new AppError(
      "Empresa nao encontrada.",
      404
    )
  }

  await prisma.empresa.delete({
    where: {
      id: BigInt(id),
    },
  })

  return true
}

// ======================================================
// EXPORTS
// ======================================================

module.exports = {
  listarEmpresas,
  buscarEmpresaPorId,
  criarEmpresa,
  excluirEmpresa,
  buscarInvestimento,
  atualizarInvestimento,
}