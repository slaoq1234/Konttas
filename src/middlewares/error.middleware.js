const AppError = require("../utils/AppError")

// Middleware global de tratamento de erros. Deve ser o ULTIMO
// app.use() registrado em app.js.
function errorMiddleware(err, req, res, next) {
  console.error(err)

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({ sucesso: false, mensagem: err.message })
  }

  // Erros conhecidos do Prisma
  if (err.code === "P2002") {
    return res.status(409).json({ sucesso: false, mensagem: "Registro duplicado (valor unico ja existe)." })
  }
  if (err.code === "P2025") {
    return res.status(404).json({ sucesso: false, mensagem: "Registro nao encontrado." })
  }
  if (err.code === "P2003") {
    return res.status(400).json({ sucesso: false, mensagem: "Referencia invalida (chave estrangeira)." })
  }

  return res.status(500).json({ sucesso: false, mensagem: "Erro interno do servidor." })
}

module.exports = errorMiddleware
