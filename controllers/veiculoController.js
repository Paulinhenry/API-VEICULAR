const pool = require("../db");
const AppError = require("../utils/AppError");

// GET - Lista apenas os veículos do usuário autenticado
async function listarVeiculos(req, res, next) {
  try {
    const result = await pool.query(
      "SELECT * FROM veiculos WHERE usuario_id = $1",
      [req.usuario.id]
    );

    res.json(result.rows);
  } catch (error) {
    next(error);
  }
}

// POST - Cria um novo veículo garantindo tipos inteiros para o banco
async function criarVeiculo(req, res, next) {
  const { marca, modelo, ano, fipe, manutencao, reclamacoes } = req.body;

  try {
    const result = await pool.query(
      `INSERT INTO veiculos (marca, modelo, ano, fipe, manutencao, reclamacoes, usuario_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [
        marca, 
        modelo, 
        ano, 
        Math.floor(fipe), // Garante que fipe seja integer
        manutencao, 
        reclamacoes, 
        req.usuario.id
      ]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    next(error);
  }
}

// PUT - Atualização COMPLETA (incluindo todos os campos da sua tabela)
async function atualizarVeiculo(req, res, next) {
  const { id } = req.params;
  const { marca, modelo, ano, fipe, manutencao, reclamacoes } = req.body;

  try {
    const result = await pool.query(
      `UPDATE veiculos 
       SET marca=$1, modelo=$2, ano=$3, fipe=$4, manutencao=$5, reclamacoes=$6 
       WHERE id=$7 AND usuario_id=$8
       RETURNING *`,
      [
        marca, 
        modelo, 
        ano, 
        Math.floor(fipe), 
        manutencao, 
        reclamacoes, 
        id, 
        req.usuario.id
      ]
    );

    if (result.rows.length === 0) {
      throw new AppError("Veículo não encontrado ou sem permissão", 404);
    }

    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
}

// PATCH - Atualização PARCIAL dinâmica
async function atualizarParcial(req, res, next) {
  const { id } = req.params;
  const campos = req.body;

  if (Object.keys(campos).length === 0) {
    throw new AppError("Nenhum campo fornecido para atualização", 400);
  }

  let setClause = [];
  let values = [];
  let index = 1;

  for (let key in campos) {
    // Tratamento especial para a FIPE se ela for enviada no PATCH
    let valor = key === 'fipe' ? Math.floor(campos[key]) : campos[key];
    
    setClause.push(`${key}=$${index}`);
    values.push(valor);
    index++;
  }

  // Adiciona ID e Usuario_ID para a cláusula WHERE
  values.push(id); // index
  values.push(req.usuario.id); // index + 1

  const query = `
    UPDATE veiculos
    SET ${setClause.join(", ")}
    WHERE id=$${index} AND usuario_id=$${index + 1}
    RETURNING *
  `;

  try {
    const result = await pool.query(query, values);

    if (result.rows.length === 0) {
      throw new AppError("Veículo não encontrado ou sem permissão", 404);
    }

    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
}

// DELETE - Remove o veículo apenas se pertencer ao usuário
async function deletarVeiculo(req, res, next) {
  const { id } = req.params;

  try {
    const result = await pool.query(
      "DELETE FROM veiculos WHERE id=$1 AND usuario_id=$2 RETURNING *",
      [id, req.usuario.id]
    );

    if (result.rows.length === 0) {
      throw new AppError("Veículo não encontrado ou sem permissão", 404);
    }

    res.json({ mensagem: "Veículo deletado com sucesso" });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  listarVeiculos,
  criarVeiculo,
  atualizarVeiculo,
  atualizarParcial,
  deletarVeiculo
};