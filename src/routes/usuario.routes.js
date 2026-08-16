const router = require("express").Router()
const auth = require("../middlewares/auth.middleware")
const role = require("../middlewares/role.middleware")
const controller = require("../controllers/usuario.controller")

// PUBLIC — aluno se cadastra sozinho (tambem pode ser usado pela professora, autenticada ou nao)
router.post("/", controller.criar)

// TEACHER
router.get("/", auth, role("TEACHER"), controller.listar)

// TEACHER ou o proprio usuario (verificado no service)
router.get("/:id", auth, controller.buscarPorId)

module.exports = router
