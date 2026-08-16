// Erro de aplicacao "esperado" (validacao, permissao, nao encontrado, etc).
// O middleware de erros usa statusCode para responder o HTTP correto.
class AppError extends Error {
  constructor(message, statusCode = 400) {
    super(message)
    this.statusCode = statusCode
    this.isOperational = true
  }
}

module.exports = AppError
