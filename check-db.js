require("dotenv").config();
const pool = require("./db");

async function diagnostico() {
  try {
    console.log("🔍 Verificando estrutura do banco...");
    const res = await pool.query(`
      SELECT table_name, column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name IN ('usuarios', 'veiculos', 'api_keys', 'refresh_tokens')
      ORDER BY table_name, ordinal_position;
    `);
    
    console.table(res.rows);
    process.exit();
  } catch (err) {
    console.error("❌ Erro ao acessar o banco:", err.message);
    process.exit(1);
  }
}

diagnostico();