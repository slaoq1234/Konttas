const router = require("express").Router()

const auth = require("../middlewares/auth.middleware")

const controller = require("../controllers/venda.controller")

// ======================================================
// VENDAS
// ======================================================

// STUDENT da própria empresa
router.post(
  "/vendas",
  auth,
  controller.criar
)

// STUDENT da própria empresa ou TEACHER
router.get(
  "/empresas/:empresaId/vendas",
  auth,
  controller.listarPorEmpresa
)

// STUDENT da própria empresa ou TEACHER
router.get(
  "/empresas/:empresaId/dashboard",
  auth,
  controller.dashboard
)

// STUDENT da própria empresa
router.delete(
  "/vendas/:id",
  auth,
  controller.excluir
)

module.exports = router