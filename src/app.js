require("dotenv").config()

// BigInt (usado nos IDs BIGSERIAL do Postgres) nao tem serializacao JSON
// nativa. Como os IDs desta aplicacao nao ultrapassam Number.MAX_SAFE_INTEGER,
// convertemos para number automaticamente em qualquer res.json(...).
// eslint-disable-next-line no-extend-native
BigInt.prototype.toJSON = function () {
  return Number(this)
}

const express = require("express")
const cors = require("cors")

const authRoutes = require("./routes/auth.routes")
const usuarioRoutes = require("./routes/usuario.routes")
const salaRoutes = require("./routes/sala.routes")
const empresaRoutes = require("./routes/empresa.routes")
const produtoRoutes = require("./routes/produto.routes")
const vendaRoutes = require("./routes/venda.routes")
const errorMiddleware = require("./middlewares/error.middleware")

const app = express()

app.use(cors())
app.use(express.json())

app.get("/api/health", (req, res) => {
  res.json({ sucesso: true, mensagem: "API no ar." })
})

app.use("/api/auth", authRoutes)
app.use("/api/usuarios", usuarioRoutes)
app.use("/api/salas", salaRoutes)
app.use("/api/empresas", empresaRoutes)
// produtoRoutes e vendaRoutes definem seus proprios caminhos completos
// (ex: /empresas/:empresaId/produtos), por isso sao montados na raiz /api.
app.use("/api", produtoRoutes)
app.use("/api", vendaRoutes)

app.use((req, res) => {
  res.status(404).json({ sucesso: false, mensagem: "Rota nao encontrada." })
})

app.use(errorMiddleware)

module.exports = app
