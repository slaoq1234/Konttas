
function generateRoomCode() {
  const numero = Math.floor(1000 + Math.random() * 9000)
  return `SALA-${numero}`
}

module.exports = { generateRoomCode }
