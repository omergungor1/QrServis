import { getBusiness } from "@/lib/actions/orders";
import { PaymentPage } from "@/components/cart/payment-page";

export default async function OdemePage() {
  const business = await getBusiness();
  return <PaymentPage settings={business} />;
}
