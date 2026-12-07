const express = require('express');

const deliveryController = require('./delivery.controller');
const { authenticateToken } = require('../../middlewares/auth.middleware');

const router = express.Router();

router.get('/status', authenticateToken, deliveryController.getStatus);
router.post('/pedidos', authenticateToken, deliveryController.notConfigured);
router.post(
  '/pedidos/:id/status',
  authenticateToken,
  deliveryController.notConfigured
);

module.exports = router;
