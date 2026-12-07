const express = require('express');

const inventoryController = require('./inventory.controller');
const asyncHandler = require('../../utils/asyncHandler');
const { authenticateToken } = require('../../middlewares/auth.middleware');
const { authorizeRoles } = require('../../middlewares/rbac.middleware');

const router = express.Router();
const inventoryStaff = authorizeRoles('ADMIN', 'GERENTE', 'ESTOQUISTA');

router.get('/', authenticateToken, asyncHandler(inventoryController.list));
router.post(
  '/movimentar',
  authenticateToken,
  inventoryStaff,
  asyncHandler(inventoryController.movimentar)
);
router.get('/historico', authenticateToken, asyncHandler(inventoryController.historico));

module.exports = router;
