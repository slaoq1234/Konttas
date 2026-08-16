const asyncHandler = require("../utils/asyncHandler")
const usuarioService = require("../services/usuario.service")

const criar = asyncHandler(async (req, res) => {
  const { nome, senha, tipo, nomeEmpresa, codigoSala } = req.body

  if (tipo && tipo !== "STUDENT") {
    return res.status(400).json({
      sucesso: false,
      mensagem: "Este endpoint cadastra apenas usuarios do tipo STUDENT.",
    })
  }

  const usuario = await usuarioService.cadastrarAluno({ nome, senha, nomeEmpresa, codigoSala })
  res.status(201).json({ sucesso: true, dados: usuario })
})

const listar = asyncHandler(async (req, res) => {
  const usuarios = await usuarioService.listarUsuarios()
  res.json({ sucesso: true, dados: usuarios })
})

const buscarPorId = asyncHandler(async (req, res) => {
  const usuario = await usuarioService.buscarUsuarioPorId(req.params.id, req.user)
  res.json({ sucesso: true, dados: usuario })
})

module.exports = { criar, listar, buscarPorId }
