const assert = require('node:assert/strict');
const { after, before, test } = require('node:test');
const jwt = require('jsonwebtoken');
const app = require('../src/app');
const db = require('../src/config/db');
const env = require('../src/config/env');

let server;
let baseUrl;
const token = jwt.sign(
  { id: 1, nivel_acesso: 'ADMIN' },
  env.jwt.secret,
  { expiresIn: '1m' }
);

before(async () => {
  server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
  await db.end();
});

test('delivery integration routes require an authenticated BurgerFlow user', async () => {
  const response = await fetch(
    `${baseUrl}/api/integracoes/entregas/status`
  );
  const body = await response.json();

  assert.equal(response.status, 401);
  assert.equal(body.error.code, 'UNAUTHORIZED');
});

test('delivery integration status advertises disabled inbound and outbound flows', async () => {
  const response = await fetch(
    `${baseUrl}/api/integracoes/entregas/status`,
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  const body = await response.json();

  assert.equal(response.status, 200);
  assert.equal(body.integration.provider, null);
  assert.equal(body.integration.status, 'not_configured');
  assert.equal(
    body.integration.flows.receiveOrders.path,
    '/api/integracoes/entregas/pedidos'
  );
  assert.equal(
    body.integration.flows.publishOrderStatus.path,
    '/api/integracoes/entregas/pedidos/:id/status'
  );
});

test('delivery order flows report that a provider must be configured first', async () => {
  const requests = [
    {
      method: 'POST',
      path: '/api/integracoes/entregas/pedidos',
    },
    {
      method: 'POST',
      path: '/api/integracoes/entregas/pedidos/123/status',
    },
  ];

  for (const request of requests) {
    const response = await fetch(`${baseUrl}${request.path}`, {
      method: request.method,
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({}),
    });
    const body = await response.json();

    assert.equal(response.status, 503);
    assert.equal(
      body.error.code,
      'DELIVERY_INTEGRATION_NOT_CONFIGURED'
    );
  }
});
