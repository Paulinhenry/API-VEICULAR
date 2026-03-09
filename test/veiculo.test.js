const request = require("supertest");
const app = require("../server");
const pool = require("../db");

describe("Testes do CRUD de Veículos (/veiculo)", () => {
  let token = "";
  let apiKey = "";
  let veiculoId = "";

  const usuarioVeiculo = {
    nome: "Vendedor de Carros",
    email: "vendedor@teste.com",
    senha: "senha_segura_123"
  };

  const veiculoTeste = {
    marca: "Toyota",
    modelo: "Corolla",
    ano: 2022,
    fipe: 120000,
    manutencao: 0,
    reclamacoes: 0
  };

  beforeAll(async () => {
    try {
      // 1. Limpa o usuário de teste
      // IMPORTANTE: Se isso falhar, você PRECISA rodar o ALTER TABLE com CASCADE no banco
      await pool.query("TRUNCATE usuarios RESTART IDENTITY CASCADE");
      
      // 2. Registra o novo usuário
      const resRegistro = await request(app)
        .post("/auth/registrar")
        .send(usuarioVeiculo);
      
      if (resRegistro.statusCode !== 201) {
        throw new Error(`Falha no Registro: ${JSON.stringify(resRegistro.body)}`);
      }
      
      apiKey = resRegistro.body.apiKey;

      // 3. Realiza o login
      const resLogin = await request(app)
        .post("/auth/login")
        .send({
          email: usuarioVeiculo.email,
          senha: usuarioVeiculo.senha
        });
      
      if (resLogin.statusCode !== 200) {
        throw new Error(`Falha no Login: ${JSON.stringify(resLogin.body)}`);
      }
      
      token = resLogin.body.accessToken;

    } catch (err) {
      console.error("🔥 ERRO NO SETUP DOS TESTES:", err.message);
    }
  });

  afterAll(async () => {
    await pool.end();
  });

  it("🔒 Não deve permitir acessar sem API Key ou Token", async () => {
    const res = await request(app).get("/veiculo");
    expect(res.statusCode).toBe(401); 
  });

  it("✅ Deve criar um novo veículo com sucesso (POST)", async () => {
    const res = await request(app)
      .post("/veiculo")
      .set("Authorization", `Bearer ${token}`)
      .set("x-api-key", apiKey)
      .send(veiculoTeste);

    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty("id");
    veiculoId = res.body.id;
  });

  it("📋 Deve listar os veículos", async () => {
    const res = await request(app)
      .get("/veiculo")
      .set("Authorization", `Bearer ${token}`)
      .set("x-api-key", apiKey);

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBeTruthy();
  });

  it("🔄 Deve atualizar completamente via PUT", async () => {
    const res = await request(app)
      .put(`/veiculo/${veiculoId}`)
      .set("Authorization", `Bearer ${token}`)
      .set("x-api-key", apiKey)
      .send({
        ...veiculoTeste,
        modelo: "Corolla Cross",
        fipe: 150000
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.modelo).toBe("Corolla Cross");
  });

  it("🗑️ Deve deletar o veículo", async () => {
    const res = await request(app)
      .delete(`/veiculo/${veiculoId}`)
      .set("Authorization", `Bearer ${token}`)
      .set("x-api-key", apiKey);

    expect(res.statusCode).toBe(200);
  });
});