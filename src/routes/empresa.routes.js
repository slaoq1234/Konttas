const router = require("express").Router()
const auth = require("../middlewares/auth.middleware")
const role = require("../middlewares/role.middleware")
const controller = require("../controllers/empresa.controller")

router.get("/", auth, role("TEACHER"), controller.listar)
// TEACHER ou STUDENT da propria empresa (verificado no service)
router.get("/:id", auth, controller.buscarPorId)
router.post("/", auth, role("TEACHER"), controller.criar)
router.delete("/:id", auth, role("TEACHER"), controller.excluir)

module.exports = router
