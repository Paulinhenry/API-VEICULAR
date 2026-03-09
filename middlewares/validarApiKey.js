const pool = require("../db");

async function validarApiKey(req, res, next) {
  const apiKey = req.headers["x-api-key"];

  if (!apiKey) {
    return res.status(401).json({ erro: "API Key não fornecida" });
  }

  try {
    const result = await pool.query(
      "SELECT * FROM api_keys WHERE api_key=$1 AND ativo=true",
      [apiKey]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ erro: "API Key inválida" });
    }

    
    req.usuario = { id: result.rows[0].usuario_id };

    next();
  } catch (error) {
    
    return res.status(500).json({ erro: "Erro interno ao validar API Key" });
  }
}

module.exports = validarApiKey;