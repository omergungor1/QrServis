import { getPanelOrders } from "@/lib/actions/orders";
import { OrdersPanel } from "@/components/panel/orders-panel";

export default async function SiparislerPage() {
  const orders = await getPanelOrders();
  return <OrdersPanel initialOrders={orders} />;
}
