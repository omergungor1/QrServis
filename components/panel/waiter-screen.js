"use client";

import { useState, useEffect, useTransition, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { getWaiterTasks, updateWaiterTaskStatus } from "@/lib/actions/orders";
import { StaffScreenHeader } from "@/components/panel/staff-screen-header";
import {
  StaffOrderAccordionItem,
  OrderDetailsContent,
  OrderCustomerInfo,
  getOrderItemCount,
} from "@/components/panel/staff-order-accordion";
import { cn } from "@/lib/utils";
import { format } from "date-fns";

const COLUMNS = [
  { key: "ready", label: "Hazır", color: "border-green-400" },
  { key: "serving", label: "Serviste", color: "border-blue-400" },
];

export function WaiterScreen({ initialTasks, tables, businessId }) {
  const [tasks, setTasks] = useState(initialTasks);
  const [tableFilter, setTableFilter] = useState("");
  const [isPending, startTransition] = useTransition();
  const [isMaximized, setIsMaximized] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [refreshSuccess, setRefreshSuccess] = useState(false);
  const [expandedKey, setExpandedKey] = useState(null);

  const refresh = useCallback(async () => {
    const data = await getWaiterTasks(businessId, tableFilter || undefined);
    setTasks(data);
    return data;
  }, [businessId, tableFilter]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel("waiter-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "waiter_tasks" },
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

  function handleStatusChange(task, newStatus) {
    startTransition(async () => {
      await updateWaiterTaskStatus(task.id, newStatus, task.order_id);
      setExpandedKey(null);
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
        title="Garson Ekranı"
        dark
        onRefresh={handleManualRefresh}
        refreshing={refreshing}
        refreshSuccess={refreshSuccess}
        isMaximized={isMaximized}
        onToggleMaximize={() => setIsMaximized((v) => !v)}
      />

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden p-4">
        <Select
          value={tableFilter}
          onChange={setTableFilter}
          placeholder="Tüm Masalar"
          options={tables.map((t) => ({ value: t.id, label: t.name }))}
          className="mb-4 max-w-xs shrink-0 border-gray-600 bg-gray-800 text-white focus-visible:ring-green-400"
        />

        <div className="grid h-full min-h-0 flex-1 gap-4 md:grid-cols-2">
          {COLUMNS.map((col) => {
            const items = tasks.filter((t) => t.status === col.key);
            return (
              <div
                key={col.key}
                className={`flex h-full min-h-0 flex-col rounded-xl border-t-4 ${col.color} bg-gray-800 p-3`}
              >
                <h2 className="mb-3 shrink-0 text-lg font-semibold">
                  {col.label} ({items.length})
                </h2>
                <div className="min-h-0 flex-1 space-y-2 overflow-y-auto">
                  {items.map((task) => {
                    const order = task.orders;
                    if (!order) return null;

                    const tableName =
                      task.restaurant_tables?.name ||
                      order.restaurant_tables?.name ||
                      "Paket";
                    const itemKey = `${col.key}-${task.id}`;
                    const isExpanded = expandedKey === itemKey;

                    return (
                      <StaffOrderAccordionItem
                        key={task.id}
                        expanded={isExpanded}
                        onToggle={() => toggleExpanded(col.key, task.id)}
                        title={tableName}
                        meta={order.order_number}
                        subtitle={`Hazır: ${format(new Date(task.ready_at), "HH:mm")} · ${getOrderItemCount(order.order_items)} ürün`}
                        headerAction={
                          col.key === "ready" ? (
                            <Button
                              size="sm"
                              onClick={() => handleStatusChange(task, "serving")}
                              disabled={isPending}
                            >
                              Servise Çıktı
                            </Button>
                          ) : (
                            <Button
                              size="sm"
                              onClick={() => handleStatusChange(task, "delivered")}
                              disabled={isPending}
                            >
                              Teslim Edildi
                            </Button>
                          )
                        }
                      >
                        <OrderDetailsContent order={order} />
                        <OrderCustomerInfo order={order} />
                      </StaffOrderAccordionItem>
                    );
                  })}
                  {items.length === 0 && (
                    <p className="py-8 text-center text-sm text-gray-500">Sipariş yok</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
