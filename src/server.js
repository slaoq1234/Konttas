const app = require("./app")
const { testConnection } = require("./config/database")

const PORT = process.env.PORT || 3000

async function start() {
  await testConnection()
  app.listen(PORT, () => {
    console.log(`[api] Servidor rodando em http://localhost:${PORT}`)
    
  })
}

start()
