const { PrismaClient } = require("@prisma/client")


const prisma = new PrismaClient()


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
