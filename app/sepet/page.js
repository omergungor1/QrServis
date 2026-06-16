import { getTables, getBusiness } from "@/lib/actions/orders";
import { CartPage } from "@/components/cart/cart-page";

export default async function SepetPage() {
  const [tables, business] = await Promise.all([getTables(), getBusiness()]);
  return <CartPage tables={tables} settings={business} />;
}
