const express = require('express');

const kitchenController = require('./kitchen.controller');
const asyncHandler = require('../../utils/asyncHandler');
const { authenticateToken } = require('../../middlewares/auth.middleware');
const validate = require('../../middlewares/validate.middleware');
const {
  authorizeRoles,
  authorizeOrderStatus,
} = require('../../middlewares/rbac.middleware');
const orderSchemas = require('../orders/order.schemas');

const router = express.Router();
const kitchenStaff = authorizeRoles(
  'ADMIN',
  'GERENTE',
  'OPERADOR_CAIXA',
  'ATENDENTE',
  'COZINHA'
);

router.get(
  '/pedidos',
  authenticateToken,
  kitchenStaff,
  asyncHandler(kitchenController.listOrders)
);
router.patch(
  '/pedidos/:id/status',
  authenticateToken,
  validate(orderSchemas.status),
  authorizeOrderStatus,
  asyncHandler(kitchenController.updateStatus)
);

module.exports = router;
