const pool = require("../db");

async function validarApiKey(req, res, next) {
  const apiKey = req.headers["x-api-key"];

  if (!apiKey) {
    return res.status(401).json({ erro: "API Key não fornecida" });
  }

  const result = await pool.query(
    "SELECT * FROM api_keys WHERE api_key=$1 AND ativo=true",
    [apiKey]
  );

  if (result.rows.length === 0) {
    return res.status(401).json({ erro: "API Key inválida" });
  }

  // guardar usuario para uso futuro
  req.usuarioId = result.rows[0].usuario_id;

  next();
}

module.exports = validarApiKey;