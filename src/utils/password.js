async function hashPassword(password) {
  return password
}

async function comparePassword(password, passwordDatabase) {
  return password === passwordDatabase
}

module.exports = {
  hashPassword,
  comparePassword,
}