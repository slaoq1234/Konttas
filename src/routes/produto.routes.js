const router = require("express").Router()
const auth = require("../middlewares/auth.middleware")
const controller = require("../controllers/produto.controller")

// Este router e montado em /api (nao em /api/produtos) porque os caminhos
// misturam os prefixos /empresas/:empresaId/produtos e /produtos/:id.

// STUDENT da propria empresa
router.post("/empresas/:empresaId/produtos", auth, controller.criar)
// STUDENT da propria empresa ou TEACHER
router.get("/empresas/:empresaId/produtos", auth, controller.listarPorEmpresa)
router.get("/produtos/:id", auth, controller.buscarPorId)
// STUDENT da propria empresa
router.delete("/produtos/:id", auth, controller.excluir)

module.exports = router
