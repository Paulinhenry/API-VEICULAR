require("dotenv").config();
const pool = require("./db");
const fs = require("fs");
const path = require("path");

async function setup() {
  try {
    console.log("🛠️ Iniciando setup do banco de dados...");
    const sql = fs.readFileSync(path.join(__dirname, "init.sql"), "utf8");
    
    // Executa o seu arquivo SQL
    await pool.query(sql);
    
    // Aplica as correções de CASCATA automaticamente
    await pool.query(`
      ALTER TABLE api_keys DROP CONSTRAINT IF EXISTS api_keys_usuario_id_fkey;
      ALTER TABLE api_keys ADD CONSTRAINT api_keys_usuario_id_fkey FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE;
      
      ALTER TABLE veiculos DROP CONSTRAINT IF EXISTS veiculos_usuario_id_fkey;
      ALTER TABLE veiculos ADD CONSTRAINT veiculos_usuario_id_fkey FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE;
      
      ALTER TABLE refresh_tokens DROP CONSTRAINT IF EXISTS refresh_tokens_usuario_id_fkey;
      ALTER TABLE refresh_tokens ADD CONSTRAINT refresh_tokens_usuario_id_fkey FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE;
    `);

    console.log("✅ Banco de dados configurado com sucesso e pronto para os testes!");
    process.exit();
  } catch (err) {
    console.error("❌ Erro no setup:", err.message);
    process.exit(1);
  }
}

setup();