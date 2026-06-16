import { getMenuItemsAdmin, getCategoriesAdmin } from "@/lib/actions/menu";
import { getCurrentUser } from "@/lib/actions/auth";
import { MenuManagement } from "@/components/panel/menu-management";

export default async function MenuPage() {
  const user = await getCurrentUser();
  const [items, categories] = await Promise.all([
    getMenuItemsAdmin(user.businessId),
    getCategoriesAdmin(user.businessId),
  ]);

  return (
    <MenuManagement
      items={items}
      categories={categories}
      businessId={user.businessId}
    />
  );
}
