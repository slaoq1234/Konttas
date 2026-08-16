const router = require("express").Router()
const auth = require("../middlewares/auth.middleware")
const role = require("../middlewares/role.middleware")
const controller = require("../controllers/sala.controller")

// Todas as rotas de salas sao exclusivas da professora (TEACHER).
router.use(auth, role("TEACHER"))

router.post("/", controller.criar)
router.get("/", controller.listar)
router.get("/:id", controller.buscarPorId)
router.get("/:id/empresas", controller.empresasDaSala)
router.get("/:id/vendas", controller.vendasDaSala)
router.get("/:id/dashboard", controller.dashboardDaSala)
router.delete("/:id", controller.excluir)

module.exports = router
