const request = require("supertest");
const app = require("../server");
const pool = require("../db");

describe("Testes da Rota de Autenticação (/auth)", () => {
  
  // 1. Limpa APENAS o usuário de teste antes de começar
  beforeAll(async () => {
    await pool.query("TRUNCATE usuarios RESTART IDENTITY CASCADE");
  });

  // 2. Fecha a conexão com o banco quando os testes terminarem
  afterAll(async () => {
    await pool.end();
  });

  const usuarioTeste = {
    nome: "Comprador do Boilerplate",
    email: "comprador@teste.com",
    senha: "senha_super_segura_123"
  };

  it("Deve registrar um novo usuário com sucesso e retornar a API Key", async () => {
    const res = await request(app)
      .post("/auth/registrar")
      .send(usuarioTeste);

    expect(res.statusCode).toEqual(201);
    expect(res.body).toHaveProperty("usuario");
    expect(res.body).toHaveProperty("apiKey");
    expect(res.body.usuario.email).toBe(usuarioTeste.email);
  });

  it("Não deve permitir o registro de um e-mail duplicado", async () => {
    const res = await request(app)
      .post("/auth/registrar")
      .send(usuarioTeste);

    // Esperamos o erro 400 que você configurou no controller!
    expect(res.statusCode).toEqual(400);
    expect(res.body).toHaveProperty("erro", "Email já cadastrado");
  });

  it("Deve fazer login com sucesso e retornar os Tokens (Access e Refresh)", async () => {
    const res = await request(app)
      .post("/auth/login")
      .send({
        email: usuarioTeste.email,
        senha: usuarioTeste.senha
      });

    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty("accessToken");
    expect(res.body).toHaveProperty("refreshToken");
  });

  it("Não deve fazer login com senha incorreta", async () => {
    const res = await request(app)
      .post("/auth/login")
      .send({
        email: usuarioTeste.email,
        senha: "senha_errada"
      });

    expect(res.statusCode).toEqual(401);
    expect(res.body).toHaveProperty("erro", "Senha inválida");
  });
});