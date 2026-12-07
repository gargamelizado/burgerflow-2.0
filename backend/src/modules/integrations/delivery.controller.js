const { AppError } = require('../../middlewares/error.middleware');

const getStatus = (req, res) => {
  res.json({
    success: true,
    integration: {
      type: 'delivery',
      provider: null,
      status: 'not_configured',
      flows: {
        receiveOrders: {
          method: 'POST',
          path: '/api/integracoes/entregas/pedidos',
          status: 'not_configured',
        },
        publishOrderStatus: {
          method: 'POST',
          path: '/api/integracoes/entregas/pedidos/:id/status',
          status: 'not_configured',
        },
      },
    },
    message:
      'Configure um provedor, credenciais e o mapeamento de pedidos para habilitar a integração.',
  });
};

const notConfigured = (req, res, next) => {
  next(
    new AppError(
      'A integração de entrega ainda não está configurada.',
      503,
      'DELIVERY_INTEGRATION_NOT_CONFIGURED'
    )
  );
};

module.exports = {
  getStatus,
  notConfigured,
};
