import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, idempotency-key",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

const orderStatuses = new Set([
  "DRAFT",
  "CONFIRMED",
  "PARTIALLY_FULFILLED",
  "FULFILLED",
  "INVOICED",
  "CANCELLED",
  "CLOSED",
]);

function response(body: unknown, status = 200, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json", ...headers },
  });
}

function parseDate(value: string | null, field: string): string | null {
  if (value === null) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(Date.parse(`${value}T00:00:00Z`))) {
    throw new Error(`${field} must be a date in YYYY-MM-DD format`);
  }
  return value;
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const authorization = request.headers.get("Authorization");
  if (!authorization?.startsWith("Bearer ")) return response({ error: "Authentication required" }, 401);

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  if (!supabaseUrl || !anonKey) return response({ error: "Supabase environment is not configured" }, 500);

  const supabase = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authorization } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: authData, error: authError } = await supabase.auth.getUser();
  if (authError || !authData.user) return response({ error: "Invalid or expired session" }, 401);

  const tenantId = authData.user.app_metadata?.tenant_id;
  if (typeof tenantId !== "string") return response({ error: "User is not assigned to a tenant" }, 403);

  const segments = new URL(request.url).pathname.split("/").filter(Boolean);
  const salesSegment = segments.lastIndexOf("sales");
  const route = salesSegment >= 0 ? segments.slice(salesSegment + 1) : segments.slice(-1);

  if (route[0] !== "orders") return response({ error: "Sales route not found" }, 404);

  if (request.method === "GET" && route.length === 3 && (route[2] === "prefill-invoice" || route[2] === "prefill-challan")) {
    const target = route[2] === "prefill-invoice" ? "INVOICE" : "CHALLAN";
    const { data, error } = await supabase.rpc("get_sales_order_prefill", {
      p_sales_order_id: route[1],
      p_target: target,
    });
    if (error) {
      const status = error.code === "P0002" ? 404 : error.code === "42501" ? 403 : 400;
      return response({ error: "Could not prepare sales order conversion", detail: error.message }, status);
    }
    return response({ data });
  }

  if (request.method === "GET" && route.length === 1) {
    try {
      const url = new URL(request.url);
      const page = Math.max(1, Number.parseInt(url.searchParams.get("page") ?? "1", 10) || 1);
      const limit = Math.min(100, Math.max(1, Number.parseInt(url.searchParams.get("limit") ?? "25", 10) || 25));
      const from = (page - 1) * limit;
      const orderDateFrom = parseDate(url.searchParams.get("order_date_from"), "order_date_from");
      const orderDateTo = parseDate(url.searchParams.get("order_date_to"), "order_date_to");
      const expectedDeliveryDate = parseDate(url.searchParams.get("expected_delivery_date"), "expected_delivery_date");

      let query = supabase
        .from("sales_order")
        .select("*, sales_order_line(count)", { count: "exact" })
        .eq("tenant_id", tenantId)
        .order("order_date", { ascending: false })
        .range(from, from + limit - 1);

      const search = url.searchParams.get("search")?.trim();
      if (search) query = query.ilike("so_number", `%${search}%`);
      if (orderDateFrom) query = query.gte("order_date", orderDateFrom);
      if (orderDateTo) query = query.lte("order_date", orderDateTo);
      if (expectedDeliveryDate) query = query.eq("expected_delivery_date", expectedDeliveryDate);

      for (const field of ["customer_id", "branch_location_id", "order_status", "fulfillment_status"] as const) {
        const value = url.searchParams.get(field);
        if (!value) continue;
        if (field === "order_status" && !orderStatuses.has(value)) {
          return response({ error: "Invalid order_status filter" }, 400);
        }
        query = query.eq(field, value);
      }

      const { data, error, count } = await query;
      if (error) return response({ error: "Could not load sales orders", detail: error.message }, 400);
      return response({ data, page, limit, total: count ?? 0 });
    } catch (error) {
      return response({ error: error instanceof Error ? error.message : "Invalid query" }, 400);
    }
  }

  if (request.method === "GET" && route.length === 2) {
    const orderId = route[1];
    const { data, error } = await supabase
      .from("sales_order")
      .select("*, sales_order_line(*)")
      .eq("tenant_id", tenantId)
      .eq("sales_order_id", orderId)
      .maybeSingle();
    if (error) return response({ error: "Could not load sales order", detail: error.message }, 400);
    if (!data) return response({ error: "Sales order not found" }, 404);
    return response({ data });
  }

  if (request.method === "POST" && route.length === 1) {
    let body: Record<string, unknown>;
    try {
      const parsed: unknown = await request.json();
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        return response({ error: "Request body must be a JSON object" }, 400);
      }
      body = parsed as Record<string, unknown>;
    } catch {
      return response({ error: "Request body must be valid JSON" }, 400);
    }

    const lines = body.lines;
    if (!Array.isArray(lines)) return response({ error: "lines must be an array" }, 400);
    const cleanLines = lines.map((line) => {
      if (!line || typeof line !== "object") return line;
      const item = line as Record<string, unknown>;
      return {
        sku_id: item.sku_id,
        ordered_qty: item.ordered_qty,
        unit_price: item.unit_price,
        discount_amount: item.discount_amount ?? 0,
        tax_rate: item.tax_rate ?? 0,
      };
    });

    const { data: orderId, error } = await supabase.rpc("create_sales_order", {
      p_customer_id: body.customer_id,
      p_branch_location_id: body.branch_location_id,
      p_order_date: body.order_date,
      p_expected_delivery_date: body.expected_delivery_date,
      p_price_list_id: body.price_list_id ?? null,
      p_lines: cleanLines,
    });
    if (error) return response({ error: "Could not create sales order", detail: error.message }, 400);

    const { data, error: readError } = await supabase
      .from("sales_order")
      .select("*, sales_order_line(*)")
      .eq("tenant_id", tenantId)
      .eq("sales_order_id", orderId)
      .single();
    if (readError) return response({ error: "Sales order was created but could not be loaded", detail: readError.message }, 500);
    return response({ data }, 201);
  }

  return response({ error: "Method or sales-order action not supported yet" }, 405);
});
