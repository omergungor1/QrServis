import Link from "next/link";
import { CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getOrderById } from "@/lib/actions/orders";
import { formatPrice } from "@/lib/utils";
import { format } from "date-fns";
import { tr } from "date-fns/locale";

export default async function BasariliPage({ searchParams }) {
  const params = await searchParams;
  const orderId = params.orderId;
  const order = orderId ? await getOrderById(orderId) : null;

  if (!order) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <p>Sipariş bulunamadı</p>
        <Link href="/"><Button className="mt-4">Menüye Dön</Button></Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-8">
      <div className="text-center">
        <CheckCircle className="mx-auto h-16 w-16 text-green-500" />
        <h1 className="mt-4 text-2xl font-bold">Siparişiniz Alındı!</h1>
        <p className="mt-1 text-gray-500">Teşekkür ederiz</p>
      </div>

      <div className="mt-8 space-y-4 rounded-xl border bg-white p-4">
        <div className="flex justify-between">
          <span className="text-gray-500">Sipariş No</span>
          <span className="font-semibold">{order.order_number}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500">Tarih</span>
          <span>{format(new Date(order.created_at), "d MMMM yyyy", { locale: tr })}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500">Saat</span>
          <span>{format(new Date(order.created_at), "HH:mm")}</span>
        </div>
        {order.restaurant_tables && (
          <div className="flex justify-between">
            <span className="text-gray-500">Masa</span>
            <span>{order.restaurant_tables.name}</span>
          </div>
        )}
        <div className="border-t pt-3">
          <p className="mb-2 font-medium">Siparişler</p>
          {order.order_items?.map((item) => (
            <div key={item.id} className="flex justify-between py-1 text-sm">
              <span>
                {item.quantity}x {item.name}
              </span>
              <span>{formatPrice(item.total_price * item.quantity)}</span>
            </div>
          ))}
        </div>
        <div className="flex justify-between border-t pt-3 font-bold">
          <span>Toplam</span>
          <span className="text-orange-600">{formatPrice(order.total_amount)}</span>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <Link href="/">
          <Button variant="outline" className="w-full">Menüye Dön</Button>
        </Link>
        <Link href="/siparislerim">
          <Button className="w-full">Siparişlerim</Button>
        </Link>
      </div>
    </div>
  );
}
