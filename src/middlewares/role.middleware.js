const AppError = require("../utils/AppError")


function roleMiddleware(...tiposPermitidos) {
  return (req, res, next) => {
    if (!req.user || !tiposPermitidos.includes(req.user.tipo)) {
      return next(new AppError("Voce nao tem permissao para acessar este recurso.", 403))
    }
    next()
  }
}

module.exports = roleMiddleware
