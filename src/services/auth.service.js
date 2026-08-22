const { prisma } = require("../config/database")
const { comparePassword } = require("../utils/password")
const { signToken } = require("../utils/jwt")
const AppError = require("../utils/AppError")

// LOGIN DO ALUNO


async function loginAluno({ nome, senha, codigoSala }) {
  if (!nome?.trim() || !senha || !codigoSala?.trim()) {
    throw new AppError(
      "Informe nome, senha e codigo da sala.",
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

  const usuario = await prisma.usuario.findFirst({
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

  if (!usuario) {
    throw new AppError(
      "Lider nao encontrado nesta sala. Confira o nome ou cadastre a empresa.",
      404
    )
  }

  const senhaOk = await comparePassword(
    senha,
    usuario.senha
  )

  if (!senhaOk) {
    throw new AppError(
      "Senha incorreta.",
      401
    )
  }

  const empresaId = usuario.empresaId
    ? Number(usuario.empresaId)
    : null

  const token = signToken({
    id: Number(usuario.id),
    tipo: usuario.tipo,
    empresaId,
  })

  return {
    id: Number(usuario.id),
    nome: usuario.nome,
    tipo: usuario.tipo,
    empresaId,
    token,
  }
}


// LOGIN DA PROFESSORA


async function loginProfessora({ email, senha }) {
  if (!email?.trim() || !senha) {
    throw new AppError(
      "Informe email e senha.",
      400
    )
  }

  const usuario = await prisma.usuario.findFirst({
    where: {
      tipo: "TEACHER",

      email: {
        equals: email.trim(),
        mode: "insensitive",
      },
    },
  })

  if (!usuario) {
    throw new AppError(
      "E-mail da supervisora nao encontrado.",
      404
    )
  }

  const senhaOk = await comparePassword(
    senha,
    usuario.senha
  )

  if (!senhaOk) {
    throw new AppError(
      "Senha incorreta.",
      401
    )
  }

 
  const token = signToken({
    id: Number(usuario.id),
    tipo: usuario.tipo,
    empresaId: null,
  })

  return {
    id: Number(usuario.id),
    nome: usuario.nome,
    tipo: usuario.tipo,
    empresaId: null,
    token,
  }
}

module.exports = {
  loginAluno,
  loginProfessora,
}