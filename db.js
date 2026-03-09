
const { Pool } = require("pg");

// Agora o Pool usa a string de conexão segura vinda do .env
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  // Nota: Se for hospedar em serviços como Render ou Heroku no futuro,
  // pode ser necessário descomentar a linha abaixo:
  // ssl: { rejectUnauthorized: false }
});

module.exports = pool;