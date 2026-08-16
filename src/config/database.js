const { PrismaClient } = require("@prisma/client")

// Instancia unica do Prisma Client, reaproveitada em toda a aplicacao.
const prisma = new PrismaClient()

// Testa a conexao com o PostgreSQL ao iniciar o servidor.
// Se falhar, encerra o processo com uma mensagem clara no terminal.
async function testConnection() {
  try {
    await prisma.$queryRaw`SELECT 1`
    console.log("[db] Conexao com o PostgreSQL estabelecida com sucesso.")
  } catch (err) {
    console.error("[db] Falha ao conectar ao PostgreSQL:", err.message)
    console.error("[db] Verifique a variavel DATABASE_URL no arquivo .env.")
    process.exit(1)
  }
}

module.exports = { prisma, testConnection }
