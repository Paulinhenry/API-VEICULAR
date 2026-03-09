require("dotenv").config();
const express = require("express");
const app = express();

// Importações do Swagger
const swaggerUi = require("swagger-ui-express");
const swaggerDocs = require("./swagger"); // Certifique-se de que criou o arquivo swagger.js na raiz

// Middlewares essenciais
app.use(express.json()); // DEVE vir antes das rotas

// Rota da Documentação
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocs));

// Rotas da API
const authRoutes = require("./routes/authRoutes");
const veiculoRoutes = require("./routes/veiculoRoutes");

app.use("/auth", authRoutes);
app.use("/veiculo", veiculoRoutes);

// Error Handler (Sempre por último)
const errorHandler = require("./middlewares/errorHandler");
app.use(errorHandler);

const rateLimit = require("express-rate-limit");
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 200, // limite de requisições
  message: "Muitas requisições, tente novamente mais tarde"
});
app.use(limiter);

if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
    console.log(`📖 Documentação disponível em http://localhost:${PORT}/api-docs`);
  });
}

// Exportamos o app para que o Jest consiga testar as rotas
module.exports = app;