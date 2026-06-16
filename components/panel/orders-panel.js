"use client";

import { useState, useEffect, useTransition } from "react";
import { Tabs } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getPanelOrders, updateOrderStatus } from "@/lib/actions/orders";
import { formatPrice, getOrderStatusLabel, getOrderStatusColor, formatScheduledLabel } from "@/lib/utils";
import { format, isToday, isTomorrow } from "date-fns";
import { ORDER_STATUSES } from "@/lib/constants";

const statusTabs = [
  { value: "all", label: "Tümü" },
  { value: "pending", label: "Bekliyor" },
  { value: "preparing", label: "Hazırlanıyor" },
  { value: "ready", label: "Hazır" },
  { value: "delivered", label: "Teslim Edildi" },
  { value: "cancelled", label: "İptal" },
];

const nextStatus = {
  pending: "preparing",
  preparing: "ready",
  ready: "delivered",
};

export function OrdersPanel({ initialOrders }) {
  const [orders, setOrders] = useState(initialOrders);
  const [activeTab, setActiveTab] = useState("all");
  const [isPending, startTransition] = useTransition();

  const filtered =
    activeTab === "all" ? orders : orders.filter((o) => o.status === activeTab);

  async function handleStatusChange(orderId, newStatus) {
    startTransition(async () => {
      await updateOrderStatus(orderId, newStatus);
      const updated = await getPanelOrders();
      setOrders(updated);
    });
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Siparişler</h1>
      <Tabs tabs={statusTabs} activeTab={activeTab} onChange={setActiveTab} />

      <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {filtered.map((order) => (
          <div key={order.id} className="rounded-xl border bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="font-bold">{order.order_number}</span>
              <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${getOrderStatusColor(order.status)}`}>
                {getOrderStatusLabel(order.status)}
              </span>
            </div>
            <div className="mt-2 space-y-1 text-sm text-gray-500">
              {order.restaurant_tables && <p>Masa: {order.restaurant_tables.name}</p>}
              <p>Müşteri: {order.customer_name}</p>
              <p className="font-medium text-gray-800">
                İstenen zaman: {formatScheduledLabel(order.scheduled_time)}
              </p>
              {order.scheduled_time && isTomorrow(new Date(order.scheduled_time)) && (
                <span className="inline-block rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-800">
                  Yarın
                </span>
              )}
              {order.scheduled_time &&
                !isToday(new Date(order.scheduled_time)) &&
                !isTomorrow(new Date(order.scheduled_time)) && (
                  <span className="inline-block rounded-full bg-orange-100 px-2 py-0.5 text-xs font-medium text-orange-800">
                    İleri tarihli
                  </span>
                )}
              <p className="text-xs text-gray-400">
                Sipariş alındı: {format(new Date(order.created_at), "d MMM yyyy HH:mm")}
              </p>
            </div>
            <div className="mt-3 border-t pt-3">
              {order.order_items?.map((item) => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span>{item.quantity}x {item.name}</span>
                  <span>{formatPrice(item.total_price)}</span>
                </div>
              ))}
            </div>
            <div className="mt-3 flex items-center justify-between">
              <span className="font-bold text-orange-600">
                {formatPrice(order.total_amount)}
              </span>
              {nextStatus[order.status] && (
                <Button
                  size="sm"
                  onClick={() => handleStatusChange(order.id, nextStatus[order.status])}
                  disabled={isPending}
                >
                  → {getOrderStatusLabel(nextStatus[order.status])}
                </Button>
              )}
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <p className="py-12 text-center text-gray-500">Sipariş bulunamadı</p>
      )}
    </div>
  );
}
