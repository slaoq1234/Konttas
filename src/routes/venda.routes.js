const router = require("express").Router()
const auth = require("../middlewares/auth.middleware")
const controller = require("../controllers/venda.controller")

// Este router e montado em /api porque os caminhos misturam os prefixos
// /vendas e /empresas/:empresaId/(vendas|dashboard).

// STUDENT da propria empresa
router.post("/vendas", auth, controller.criar)
// STUDENT da propria empresa ou TEACHER
router.get("/empresas/:empresaId/vendas", auth, controller.listarPorEmpresa)
router.get("/empresas/:empresaId/dashboard", auth, controller.dashboard)

module.exports = router
