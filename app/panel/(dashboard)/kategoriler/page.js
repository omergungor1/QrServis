import { getCategoriesAdmin } from "@/lib/actions/menu";
import { getCurrentUser } from "@/lib/actions/auth";
import { CategoryManagement } from "@/components/panel/category-management";

export default async function KategorilerPage() {
  const user = await getCurrentUser();
  const categories = await getCategoriesAdmin(user.businessId);
  return <CategoryManagement categories={categories} businessId={user.businessId} />;
}
