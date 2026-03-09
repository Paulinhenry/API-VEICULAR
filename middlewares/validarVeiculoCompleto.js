function validarVeiculoCompleto(req, res, next) {
  const { marca, modelo, ano, fipe, manutencao, reclamacoes } = req.body;

  
  if (!marca || !modelo || !ano || !fipe || manutencao === undefined || reclamacoes === undefined) {
    return res.status(400).json({
      erro: "Todos os campos são obrigatórios (marca, modelo, ano, fipe, manutencao, reclamacoes)"
    });
  }

  if (typeof ano !== "number" || ano < 1900 || ano > new Date().getFullYear()) {
    return res.status(400).json({ erro: "Ano inválido" });
  }

  
  if (typeof fipe !== "number" || fipe <= 0) {
    return res.status(400).json({ erro: "Preço deve ser um número inteiro maior que zero" });
  }

  next();
}

module.exports = validarVeiculoCompleto;