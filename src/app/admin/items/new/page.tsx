import { ItemEditor, EMPTY_ITEM } from "@/components/admin/ItemEditor";

export const dynamic = "force-dynamic";

export default function NewItemPage() {
  return <ItemEditor initial={EMPTY_ITEM} />;
}
