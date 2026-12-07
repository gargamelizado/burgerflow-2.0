const express = require('express');

const productController = require('./product.controller');
const asyncHandler = require('../../utils/asyncHandler');
const { authenticateToken } = require('../../middlewares/auth.middleware');
const { authorizeRoles } = require('../../middlewares/rbac.middleware');

const createItemTypeRoutes = (tipo) => {
  const router = express.Router();
  const catalogManagement = authorizeRoles('ADMIN', 'GERENTE');

  router.get('/', authenticateToken, asyncHandler(productController.listByType(tipo)));
  router.post(
    '/',
    authenticateToken,
    catalogManagement,
    asyncHandler(productController.create(tipo))
  );
  router.get('/:id', authenticateToken, asyncHandler(productController.getById));
  router.put(
    '/:id',
    authenticateToken,
    catalogManagement,
    asyncHandler(productController.update(tipo))
  );
  router.delete(
    '/:id',
    authenticateToken,
    catalogManagement,
    asyncHandler(productController.remove)
  );

  return router;
};

module.exports = createItemTypeRoutes;
