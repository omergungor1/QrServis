import { getTablesAdmin } from "@/lib/actions/admin";
import { getCurrentUser } from "@/lib/actions/auth";
import { TableManagement } from "@/components/panel/table-management";

export default async function MasalarPage() {
  const user = await getCurrentUser();
  const tables = await getTablesAdmin(user.businessId);
  return <TableManagement tables={tables} businessId={user.businessId} />;
}
