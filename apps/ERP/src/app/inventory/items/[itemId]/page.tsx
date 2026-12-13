import { notFound } from "next/navigation";
import { ItemMasterPage } from "@/components/items/ItemMasterPage";
import { fetchItemMasterRecord } from "@/data/item-master-mock";

export default async function ItemDetailsPage({
  params,
}: {
  params: Promise<{ itemId: string }>;
}) {
  const { itemId } = await params;
  const item = await fetchItemMasterRecord(itemId);

  if (!item) {
    notFound();
  }

  return <ItemMasterPage key={item.id} item={item} />;
}
