const pool = require("../db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const AppError = require("../utils/AppError");
const crypto = require("crypto");

// O segredo é carregado das variáveis de ambiente 
const JWT_SECRET = process.env.JWT_SECRET;

async function me(req, res, next) {
  try {
    const result = await pool.query(
      "SELECT id, nome, email FROM usuarios WHERE id=$1",
      [req.usuario.id]
    );

    if (result.rows.length === 0) {
      throw new AppError("Usuário não encontrado", 404);
    }

    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
}

async function registrar(req, res, next) {
  const { nome, email, senha } = req.body;

  try {
    // 1. Verificação de e-mail duplicado (agora dentro da função correta)
    const emailExiste = await pool.query(
      "SELECT id FROM usuarios WHERE email=$1",
      [email]
    );

    if (emailExiste.rows.length > 0) {
      throw new AppError("Email já cadastrado", 400);
    }

    // 2. Hash da senha e inserção
    const senhaHash = await bcrypt.hash(senha, 10);

    const result = await pool.query(
      "INSERT INTO usuarios (nome, email, senha) VALUES ($1, $2, $3) RETURNING id, nome, email",
      [nome, email, senhaHash]
    );

    const apiKey = crypto.randomUUID();

    // salvar api key no banco
    await pool.query(
    `INSERT INTO api_keys (usuario_id, api_key)
     VALUES ($1, $2)`,
    [result.rows[0].id, apiKey]
);

    res.status(201).json({
    usuario: result.rows[0],
    apiKey
});

  } catch (error) {
    next(error);
  }
}

async function login(req, res, next) {
  const { email, senha } = req.body;

  try {
    const result = await pool.query(
      "SELECT * FROM usuarios WHERE email=$1",
      [email]
    );

    if (result.rows.length === 0) {
      throw new AppError("Usuário não encontrado", 404);
    }

    const usuario = result.rows[0];

    const senhaValida = await bcrypt.compare(senha, usuario.senha);

    if (!senhaValida) {
      throw new AppError("Senha inválida", 401);
    }

    // 🔐 ACCESS TOKEN
    const accessToken = jwt.sign(
      { id: usuario.id },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    // 🔄 REFRESH TOKEN
    const refreshToken = jwt.sign(
      { id: usuario.id },
      process.env.JWT_REFRESH_SECRET,
      { expiresIn: "7d" }
    );

    // Salvar refresh token no banco
    await pool.query(
      `INSERT INTO refresh_tokens (usuario_id, token, expires_at)
       VALUES ($1, $2, NOW() + INTERVAL '7 days')`,
      [usuario.id, refreshToken]
    );

    res.json({
      accessToken,
      refreshToken
    });

  } catch (error) {
    next(error);
  }
}

async function logout(req, res, next) {
  try {
    await pool.query(
      "DELETE FROM refresh_tokens WHERE usuario_id=$1",
      [req.usuario.id]
    );

    res.json({ mensagem: "Logout realizado com sucesso" });
  } catch (error) {
    next(error);
  }
}


module.exports = { registrar, login, me, logout };