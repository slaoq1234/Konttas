const router = require("express").Router()
const { login, loginProfessora } = require("../controllers/auth.controller")

// PUBLIC
router.post("/login", login)
router.post("/login/professora", loginProfessora)

module.exports = router
