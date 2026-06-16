import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/actions/auth";
import { getWaiterTasks } from "@/lib/actions/orders";
import { getTablesAdmin } from "@/lib/actions/admin";
import { WaiterScreen } from "@/components/panel/waiter-screen";

export default async function PanelGarsonPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/panel/login");

  const [tasks, tables] = await Promise.all([
    getWaiterTasks(user.businessId),
    getTablesAdmin(user.businessId),
  ]);

  return (
    <WaiterScreen
      initialTasks={tasks}
      tables={tables}
      businessId={user.businessId}
    />
  );
}
