const { Pool } = require("pg");

const pool = new Pool({
  user: "postgres",
  host: "localhost",
  database: "api_veicular", // coloque o nome do seu banco aqui
  password: "ploploplo12",
  port: 5432,
});

module.exports = pool;