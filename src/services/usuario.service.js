const { prisma } = require("../config/database")
const { hashPassword } = require("../utils/password")
const AppError = require("../utils/AppError")
const { serializeUsuario } = require("../utils/serializers")

// Cadastra um aluno/lider junto com a empresa dele
async function cadastrarAluno({
  nome,
  senha,
  nomeEmpresa,
  codigoSala,
}) {
  if (
    !nome?.trim() ||
    !senha ||
    !nomeEmpresa?.trim() ||
    !codigoSala?.trim()
  ) {
    throw new AppError(
      "Informe nome, senha, nomeEmpresa e codigoSala.",
      400
    )
  }

  const sala = await prisma.sala.findUnique({
    where: {
      codigo: codigoSala.trim().toUpperCase(),
    },
  })

  if (!sala) {
    throw new AppError(
      "Codigo de sala invalido. Confira com a professora.",
      404
    )
  }

  const nomeExistente = await prisma.usuario.findFirst({
    where: {
      tipo: "STUDENT",
      nome: {
        equals: nome.trim(),
        mode: "insensitive",
      },
      empresa: {
        salaId: sala.id,
      },
    },
  })

  if (nomeExistente) {
    throw new AppError(
      "Ja existe um lider com esse nome cadastrado nesta sala.",
      409
    )
  }

  // Agora retorna a senha normal
  const senhaNormal = await hashPassword(senha)

  const usuario = await prisma.$transaction(async (tx) => {
    const empresa = await tx.empresa.create({
      data: {
        nome: nomeEmpresa.trim(),
        salaId: sala.id,
      },
    })

    return tx.usuario.create({
      data: {
        nome: nome.trim(),
        senha: senhaNormal,
        tipo: "STUDENT",
        empresaId: empresa.id,
      },
    })
  })

  return serializeUsuario(usuario)
}

async function listarUsuarios() {
  const usuarios = await prisma.usuario.findMany({
    orderBy: {
      nome: "asc",
    },
  })

  return usuarios.map(serializeUsuario)
}

async function buscarUsuarioPorId(id, requester) {
  const usuario = await prisma.usuario.findUnique({
    where: {
      id: BigInt(id),
    },
  })

  if (!usuario) {
    throw new AppError(
      "Usuario nao encontrado.",
      404
    )
  }

  const ehOProprio =
    Number(usuario.id) === requester.id

  if (
    requester.tipo !== "TEACHER" &&
    !ehOProprio
  ) {
    throw new AppError(
      "Voce nao tem permissao para acessar este usuario.",
      403
    )
  }

  return serializeUsuario(usuario)
}

module.exports = {
  cadastrarAluno,
  listarUsuarios,
  buscarUsuarioPorId,
}