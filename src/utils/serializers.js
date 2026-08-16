// Converte os registros vindos do Prisma (BigInt/Decimal) para tipos
// JSON-friendly (number) e remove campos sensiveis como senha.

function serializeSala(sala, companyCount) {
  return {
    id: Number(sala.id),
    nome: sala.nome,
    codigo: sala.codigo,
    createdAt: sala.createdAt,
    ...(companyCount !== undefined ? { companyCount } : {}),
  }
}

function serializeEmpresa(empresa) {
  return {
    id: Number(empresa.id),
    nome: empresa.nome,
    salaId: Number(empresa.salaId),
    createdAt: empresa.createdAt,
  }
}

function serializeUsuario(usuario) {
  return {
    id: Number(usuario.id),
    nome: usuario.nome,
    email: usuario.email,
    tipo: usuario.tipo,
    empresaId: usuario.empresaId ? Number(usuario.empresaId) : null,
    createdAt: usuario.createdAt,
  }
}

function serializeProduto(produto) {
  return {
    id: Number(produto.id),
    empresaId: Number(produto.empresaId),
    nome: produto.nome,
    preco: Number(produto.preco),
    createdAt: produto.createdAt,
  }
}

function serializeVenda(venda) {
  return {
    id: Number(venda.id),
    empresaId: Number(venda.empresaId),
    produtoId: venda.produtoId ? Number(venda.produtoId) : null,
    produtoNome: venda.produtoNome,
    quantidade: venda.quantidade,
    valor: Number(venda.valor),
    formaPagamento: venda.formaPagamento,
    createdAt: venda.createdAt,
  }
}

module.exports = {
  serializeSala,
  serializeEmpresa,
  serializeUsuario,
  serializeProduto,
  serializeVenda,
}
