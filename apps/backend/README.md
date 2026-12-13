# ERP backend

Supabase project for the ERP backend. Run commands from the workspace root:

```sh
pnpm --filter @erp/backend start
pnpm --filter @erp/backend functions:serve
```

Starting the local Supabase stack requires Docker Desktop or a compatible container runtime. The Edge Function can also be deployed to a hosted Supabase project.

## Sales API

The first vertical slice is Sales Orders, served by the `sales` Edge Function:

- `GET /functions/v1/sales/orders`
- `GET /functions/v1/sales/orders/{sales_order_id}`
- `POST /functions/v1/sales/orders`

Requests require a Supabase access token. Tenant scope comes from the trusted `app_metadata.tenant_id` JWT claim; the database also applies tenant RLS. `POST` creates a draft order and calculates line and header totals in Postgres. The first migration stores shared ERP entity IDs as UUID references while their canonical schemas are being added.
