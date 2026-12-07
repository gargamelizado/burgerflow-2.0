const express = require('express');

const productController = require('./product.controller');
const asyncHandler = require('../../utils/asyncHandler');
const { authenticateToken } = require('../../middlewares/auth.middleware');
const { authorizeRoles } = require('../../middlewares/rbac.middleware');

const router = express.Router();
const catalogManagement = authorizeRoles('ADMIN', 'GERENTE');

router.get('/cardapio', authenticateToken, asyncHandler(productController.listCardapio));
router.get('/:id', authenticateToken, asyncHandler(productController.getById));
router.get('/', authenticateToken, asyncHandler(productController.list));
router.post(
  '/',
  authenticateToken,
  catalogManagement,
  asyncHandler(productController.create())
);
router.put(
  '/:id',
  authenticateToken,
  catalogManagement,
  asyncHandler(productController.update())
);
router.delete(
  '/:id',
  authenticateToken,
  catalogManagement,
  asyncHandler(productController.remove)
);

module.exports = router;
