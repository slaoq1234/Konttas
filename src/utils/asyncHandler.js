// Evita repetir try/catch em todo controller: encaminha qualquer rejeicao
// da Promise para o middleware de erros via next(err).
function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next)
}

module.exports = asyncHandler
