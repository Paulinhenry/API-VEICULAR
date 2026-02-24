const express = require("express");
const router = express.Router();
const veiculoController = require("../controllers/veiculoController");
const validarId = require("../middlewares/validarId");
const validarCompleto = require("../middlewares/validarVeiculoCompleto");
const validarParcial = require("../middlewares/validarVeiculoParcial");
const proteger = require("../middlewares/authMiddleware");
const validarApiKey = require("../middlewares/validarApiKey");

/**
 * =====================================================
 * 🔐 AUTH SCHEMES (JWT + API KEY)
 * =====================================================
 */

/**
 * @swagger
 * components:
 *   securitySchemes:
 *     bearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: JWT
 *     apiKeyAuth:
 *       type: apiKey
 *       in: header
 *       name: x-api-key
 */

/**
 * =====================================================
 * 🔥 VEÍCULOS - LISTAR E CRIAR
 * =====================================================
 */

/**
 * @swagger
 * /veiculo:
 *   get:
 *     summary: Lista todos os veículos do usuário
 *     tags:
 *       - Veículos
 *     security:
 *       - bearerAuth: []
 *       - apiKeyAuth: []
 *     responses:
 *       200:
 *         description: Lista retornada com sucesso
 *       401:
 *         description: Não autorizado
 *
 *   post:
 *     summary: Adiciona um novo veículo
 *     tags:
 *       - Veículos
 *     security:
 *       - bearerAuth: []
 *       - apiKeyAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - marca
 *               - modelo
 *               - ano
 *               - fipe
 *             properties:
 *               marca:
 *                 type: string
 *               modelo:
 *                 type: string
 *               ano:
 *                 type: number
 *               fipe:
 *                 type: number
 *     responses:
 *       201:
 *         description: Veículo criado
 */

router.get(
  "/",
  validarApiKey,
  proteger,
  veiculoController.listarVeiculos
);

router.post(
  "/",
  validarApiKey,
  proteger,
  validarCompleto,
  veiculoController.criarVeiculo
);

/**
 * =====================================================
 * 🔥 VEÍCULOS - PUT / PATCH / DELETE
 * =====================================================
 */

/**
 * @swagger
 * /veiculo/{id}:
 *   put:
 *     summary: Atualiza veículo completamente
 *     tags:
 *       - Veículos
 *     security:
 *       - bearerAuth: []
 *       - apiKeyAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Atualizado com sucesso
 *
 *   patch:
 *     summary: Atualização parcial do veículo
 *     tags:
 *       - Veículos
 *     security:
 *       - bearerAuth: []
 *       - apiKeyAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Atualizado com sucesso
 *
 *   delete:
 *     summary: Remove veículo
 *     tags:
 *       - Veículos
 *     security:
 *       - bearerAuth: []
 *       - apiKeyAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Veículo removido
 */

router.put(
  "/:id",
  validarApiKey,
  proteger,
  validarId,
  validarCompleto,
  veiculoController.atualizarVeiculo
);

router.patch(
  "/:id",
  validarApiKey,
  proteger,
  validarId,
  validarParcial,
  veiculoController.atualizarParcial
);

router.delete(
  "/:id",
  validarApiKey,
  proteger,
  validarId,
  veiculoController.deletarVeiculo
);

module.exports = router;