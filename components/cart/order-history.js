"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { getOrdersByPhone } from "@/lib/actions/orders";
import { formatPrice, formatPhone, parsePhone, getOrderStatusLabel, getOrderStatusColor } from "@/lib/utils";
import { format } from "date-fns";
import { tr } from "date-fns/locale";

export function OrderHistoryPage() {
  const [phone, setPhone] = useState("");
  const [orders, setOrders] = useState(null);
  const [loading, setLoading] = useState(false);

  async function handleSearch(e) {
    e.preventDefault();
    const cleanPhone = parsePhone(phone);
    if (cleanPhone.length !== 11) return;

    setLoading(true);
    try {
      const data = await getOrdersByPhone(cleanPhone);
      setOrders(data);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto min-h-screen max-w-lg">
      <div className="flex items-center gap-3 border-b bg-white px-4 py-3">
        <Link href="/"><ArrowLeft className="h-5 w-5" /></Link>
        <h1 className="text-lg font-semibold">Siparişlerim</h1>
      </div>

      <form onSubmit={handleSearch} className="p-4">
        <Label>Telefon Numaranız</Label>
        <div className="mt-1 flex gap-2">
          <Input
            value={formatPhone(phone)}
            onChange={(e) => setPhone(parsePhone(e.target.value))}
            placeholder="05XX XXX XX XX"
          />
          <Button type="submit" disabled={loading}>
            <Search className="h-4 w-4" />
          </Button>
        </div>
        <p className="mt-2 text-xs text-gray-500">
          Giriş yapmadan telefon numaranızla siparişlerinizi görüntüleyebilirsiniz.
        </p>
      </form>

      {orders !== null && (
        <div className="space-y-3 px-4 pb-8">
          {orders.length === 0 ? (
            <p className="py-8 text-center text-gray-500">Sipariş bulunamadı</p>
          ) : (
            orders.map((order) => (
              <div key={order.id} className="rounded-xl border bg-white p-4">
                <div className="flex items-center justify-between">
                  <span className="font-semibold">{order.order_number}</span>
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${getOrderStatusColor(order.status)}`}>
                    {getOrderStatusLabel(order.status)}
                  </span>
                </div>
                <p className="mt-1 text-sm text-gray-500">
                  {format(new Date(order.created_at), "d MMM yyyy HH:mm", { locale: tr })}
                </p>
                {order.restaurant_tables && (
                  <p className="text-sm text-gray-500">Masa: {order.restaurant_tables.name}</p>
                )}
                <div className="mt-2 border-t pt-2">
                  {order.order_items?.map((item) => (
                    <div key={item.id} className="flex justify-between text-sm">
                      <span>{item.quantity}x {item.name}</span>
                      <span>{formatPrice(item.total_price)}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-2 flex justify-between font-semibold">
                  <span>Toplam</span>
                  <span className="text-orange-600">{formatPrice(order.total_amount)}</span>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
