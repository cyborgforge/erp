import { SalesOrderDetails } from "@/components/sales-orders/SalesOrderDetails";

export default async function SalesOrderDetailsPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const { orderNumber } = await params;

  return <SalesOrderDetails orderNumber={decodeURIComponent(orderNumber)} />;
}
