# Security Review

Date: 2026-12-06

## Summary

| # | Severity | File | Lines | Vulnerability | Confidence |
|---|----------|------|-------|---------------|------------|
| 1 | 🟠 HIGH | backend/src/modules/products/product.routes.js | 12-14 | Broken access control: authenticated users can create, modify, or delete products and inventory items | 10/10 |
| 2 | 🟠 HIGH | backend/src/modules/products/itemType.routes.js | 10-14 | Broken access control: authenticated users can modify item types, including products, ingredients, combos, and promotions | 10/10 |
| 3 | 🟠 HIGH | backend/src/modules/inventory/inventory.routes.js | 9-11 | Broken access control: authenticated users can directly change stock quantities | 10/10 |
| 4 | 🟡 MEDIUM | backend/src/app.js | 20 | Security misconfiguration: unrestricted CORS accepts untrusted browser origins | 8/10 |

## Findings

### 1. Unrestricted product mutations

The create, update, and delete routes require authentication only. No role middleware restricts these operations to authorized catalog managers.

**Remediation:** Add server-side role authorization for all product mutation routes, limited to roles such as `admin` and `gerente` when appropriate.

### 2. Unrestricted item-type mutations

The dynamically generated item-type routes allow any authenticated user to mutate products, ingredients, combos, promotions, and other catalog data.

**Remediation:** Apply explicit role authorization to create, update, and delete operations. Do not rely on frontend controls as an authorization boundary.

### 3. Unrestricted inventory movements

The `/api/estoque/movimentar` endpoint accepts inventory changes from any authenticated user without a role or privilege check.

**Remediation:** Restrict inventory movements to authorized roles and validate authorization before opening or completing stock transactions.

### 4. Permissive CORS configuration

The application uses `cors()` with default settings, allowing browser requests from any origin.

**Remediation:** Configure an environment-specific allowlist of trusted frontend origins and reject other origins.

## Remediation status

All four findings have been addressed:

1. Product and item-type create, update, and delete routes now require the `admin` or `gerente` role.
2. Inventory movements now require the `admin`, `gerente`, or `estoquista` role.
3. CORS allows only origins listed in `CORS_ORIGINS`. The development default is `http://localhost:5173,http://127.0.0.1:5173`; configure the deployed frontend origins explicitly in production. Requests without an `Origin` header remain available for non-browser clients.

The backend tests cover rejected catalog and inventory mutations from a `vendedor` account, and allowed versus rejected CORS origins.
