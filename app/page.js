import { Suspense } from "react";
import { getBusiness, getCategories, getMenuItems } from "@/lib/actions/orders";
import { MenuPage } from "@/components/menu/menu-page";
import { TableQrHandler } from "@/components/menu/table-qr-handler";

export default async function HomePage() {
  const [business, categories, menuItems] = await Promise.all([
    getBusiness(),
    getCategories(),
    getMenuItems(),
  ]);

  return (
    <>
      <Suspense>
        <TableQrHandler />
      </Suspense>
      <MenuPage
        business={business}
        categories={categories}
        menuItems={menuItems}
      />
    </>
  );
}
