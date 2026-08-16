// Gera um codigo no formato SALA-XXXX (4 digitos aleatorios).
// A unicidade e conferida em sala.service.js consultando o banco.
function generateRoomCode() {
  const numero = Math.floor(1000 + Math.random() * 9000)
  return `SALA-${numero}`
}

module.exports = { generateRoomCode }
