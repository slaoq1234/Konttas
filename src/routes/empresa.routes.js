const router = require("express").Router()

const auth = require("../middlewares/auth.middleware")
const role = require("../middlewares/role.middleware")
const controller = require("../controllers/empresa.controller")

// ======================================================
// EMPRESAS
// ======================================================

// Apenas TEACHER pode listar todas as empresas
router.get(
  "/",
  auth,
  role("TEACHER"),
  controller.listar
)

// TEACHER ou STUDENT da própria empresa
router.get(
  "/:id",
  auth,
  controller.buscarPorId
)

// Apenas TEACHER pode criar empresa
router.post(
  "/",
  auth,
  role("TEACHER"),
  controller.criar
)

// Apenas TEACHER pode excluir empresa
router.delete(
  "/:id",
  auth,
  role("TEACHER"),
  controller.excluir
)

// ======================================================
// INVESTIMENTO
// ======================================================

// Consultar investimento
// TEACHER ou STUDENT da própria empresa
router.get(
  "/:id/investimento",
  auth,
  controller.buscarInvestimento
)

// Alterar investimento
// TEACHER ou STUDENT da própria empresa
router.put(
  "/:id/investimento",
  auth,
  controller.atualizarInvestimento
)

module.exports = router