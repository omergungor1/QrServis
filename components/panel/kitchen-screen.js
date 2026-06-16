"use client";

import { useState, useEffect, useTransition, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { getKitchenQueue, updateKitchenStatus } from "@/lib/actions/orders";
import { StaffScreenHeader } from "@/components/panel/staff-screen-header";
import { KitchenHorizonBar } from "@/components/panel/kitchen-horizon-bar";
import { KITCHEN_HORIZON_OPTIONS } from "@/lib/constants";
import {
  StaffOrderAccordionItem,
  StaffOrderCard,
  OrderDetailsContent,
  getOrderItemCount,
} from "@/components/panel/staff-order-accordion";
import { cn, formatScheduledLabel, isKitchenOrderVisible } from "@/lib/utils";

const COLUMNS = [
  { key: "pending", label: "Bekleyen", color: "border-amber-400", collapsible: false },
  { key: "preparing", label: "Hazırlanıyor", color: "border-blue-400", collapsible: false },
  { key: "ready", label: "Hazır", color: "border-green-400", collapsible: true },
];

export function KitchenScreen({ initialQueue, businessId }) {
  const [queue, setQueue] = useState(initialQueue);
  const [isPending, startTransition] = useTransition();
  const [isMaximized, setIsMaximized] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [refreshSuccess, setRefreshSuccess] = useState(false);
  const [expandedKey, setExpandedKey] = useState(null);
  const [horizonMinutes, setHorizonMinutes] = useState(60);

  const visibleQueue = queue.filter((item) => isKitchenOrderVisible(item, horizonMinutes));

  const refresh = useCallback(async () => {
    const data = await getKitchenQueue(businessId);
    setQueue(data);
    return data;
  }, [businessId]);

  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel("kitchen-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "kitchen_queue" },
        () => refresh()
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "orders" },
        () => refresh()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [refresh]);

  useEffect(() => {
    if (!isMaximized) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isMaximized]);

  async function handleManualRefresh() {
    setRefreshing(true);
    setRefreshSuccess(false);
    try {
      await refresh();
      setRefreshSuccess(true);
      setTimeout(() => setRefreshSuccess(false), 2500);
    } finally {
      setRefreshing(false);
    }
  }

  function handleStatusChange(queueItem, newStatus) {
    startTransition(async () => {
      await updateKitchenStatus(queueItem.id, newStatus, queueItem.order_id);
      await refresh();
    });
  }

  function toggleExpanded(columnKey, itemId) {
    const key = `${columnKey}-${itemId}`;
    setExpandedKey((prev) => (prev === key ? null : key));
  }

  return (
    <div
      className={cn(
        "flex h-screen flex-col bg-gray-900 text-white",
        isMaximized && "fixed inset-0 z-[100]"
      )}
    >
      <StaffScreenHeader
        title="Mutfak Ekranı"
        dark
        onRefresh={handleManualRefresh}
        refreshing={refreshing}
        refreshSuccess={refreshSuccess}
        isMaximized={isMaximized}
        onToggleMaximize={() => setIsMaximized((v) => !v)}
      />

      <KitchenHorizonBar
        value={horizonMinutes}
        onChange={setHorizonMinutes}
        options={KITCHEN_HORIZON_OPTIONS}
      />

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden p-4">
        <div className="grid h-full min-h-0 flex-1 gap-4 md:grid-cols-3">
          {COLUMNS.map((col) => {
            const items = visibleQueue.filter((q) => q.status === col.key);
            return (
              <div
                key={col.key}
                className={`flex h-full min-h-0 flex-col rounded-xl border-t-4 ${col.color} bg-gray-800 p-3`}
              >
                <h2 className="mb-3 shrink-0 text-lg font-semibold">
                  {col.label} ({items.length})
                </h2>
                <div className="min-h-0 flex-1 space-y-2 overflow-y-auto">
                  {items.map((item) => {
                    const order = item.orders;
                    if (!order) return null;

                    const tableName = order.restaurant_tables?.name || "Paket";
                    const scheduledLabel = formatScheduledLabel(order.scheduled_time);
                    const itemKey = `${col.key}-${item.id}`;
                    const isExpanded = expandedKey === itemKey;

                    if (col.collapsible) {
                      return (
                        <StaffOrderAccordionItem
                          key={item.id}
                          expanded={isExpanded}
                          onToggle={() => toggleExpanded(col.key, item.id)}
                          title={order.order_number}
                          meta={tableName}
                          subtitle={`${scheduledLabel} · ${getOrderItemCount(order.order_items)} ürün`}
                        >
                          <OrderDetailsContent order={order} />
                        </StaffOrderAccordionItem>
                      );
                    }

                    return (
                      <StaffOrderCard
                        key={item.id}
                        order={order}
                        tableName={tableName}
                        scheduledLabel={scheduledLabel}
                      >
                        {col.key === "pending" && (
                          <Button
                            size="sm"
                            onClick={() => handleStatusChange(item, "preparing")}
                            disabled={isPending}
                          >
                            Hazırlamaya Başla
                          </Button>
                        )}
                        {col.key === "preparing" && (
                          <Button
                            size="sm"
                            onClick={() => handleStatusChange(item, "ready")}
                            disabled={isPending}
                          >
                            Hazır
                          </Button>
                        )}
                      </StaffOrderCard>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
