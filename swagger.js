const swaggerJsDoc = require("swagger-jsdoc");

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "API Veicular",
      version: "1.0.0",
      description: "Documentação oficial da API de Veículos",
    },
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
    },
  },
  apis: ["./routes/*.js"], // Certifique-on de que este caminho está correto
};

module.exports = swaggerJsDoc(options);