const asyncHandler = require("../utils/asyncHandler")
const authService = require("../services/auth.service")

const login = asyncHandler(async (req, res) => {
  const { nome, senha, codigoSala } = req.body
  const dados = await authService.loginAluno({ nome, senha, codigoSala })
  res.json({ sucesso: true, dados })
})

const loginProfessora = asyncHandler(async (req, res) => {
  const { email, senha } = req.body
  const dados = await authService.loginProfessora({ email, senha })
  res.json({ sucesso: true, dados })
})

module.exports = { login, loginProfessora }
