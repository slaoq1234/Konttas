const { verifyToken } = require("../utils/jwt")
const AppError = require("../utils/AppError")

// Verifica o header "Authorization: Bearer TOKEN", decodifica o JWT
// e disponibiliza os dados do usuario autenticado em req.user.
function authMiddleware(req, res, next) {
  const header = req.headers.authorization

  if (!header || !header.startsWith("Bearer ")) {
    return next(new AppError("Token nao informado.", 401))
  }

  const token = header.split(" ")[1]

  try {
    const payload = verifyToken(token)
    req.user = payload // { id, tipo, empresaId }
    next()
  } catch (err) {
    return next(new AppError("Token invalido ou expirado.", 401))
  }
}

module.exports = authMiddleware
