function validarVeiculoParcial(req, res, next) {
  const campos = req.body;

  if (Object.keys(campos).length === 0) {
    return res.status(400).json({
      erro: "Nenhum campo enviado para atualização"
    });
  }

  const camposPermitidos = ["marca", "modelo", "ano", "fipe"];

  for (let key in campos) {
    if (!camposPermitidos.includes(key)) {
      return res.status(400).json({
        erro: `Campo inválido: ${key}`
      });
    }

    if (key === "ano") {
      if (typeof campos[key] !== "number" ||
          campos[key] < 1900 ||
          campos[key] > new Date().getFullYear()) {
        return res.status(400).json({
          erro: "Ano inválido"
        });
      }
    }

    if (key === "fipe") {
      if (typeof campos[key] !== "number" || campos[key] <= 0) {
        return res.status(400).json({
          erro: "Fipe deve ser maior que zero"
        });
      }
    }
  }

  next();
}

module.exports = validarVeiculoParcial;