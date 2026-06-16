import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/actions/auth";
import { getKitchenQueue } from "@/lib/actions/orders";
import { KitchenScreen } from "@/components/panel/kitchen-screen";

export default async function PanelMutfakPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/panel/login");

  const queue = await getKitchenQueue(user.businessId);
  return <KitchenScreen initialQueue={queue} businessId={user.businessId} />;
}
