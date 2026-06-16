"use client";

import { ChevronDown } from "lucide-react";
import { cn, formatPhone } from "@/lib/utils";

export function getOrderItemCount(orderItems) {
  return orderItems?.reduce((sum, item) => sum + item.quantity, 0) || 0;
}

export function OrderDetailsContent({ order }) {
  if (!order) return null;

  return (
    <>
      <div className="space-y-1">
        {order.order_items?.map((oi) => (
          <div key={oi.id} className="text-sm">
            <span className="font-medium">
              {oi.quantity}x {oi.name}
            </span>
            {oi.notes && <p className="text-xs text-yellow-400">Not: {oi.notes}</p>}
            {oi.order_item_options?.map((opt) => (
              <p key={opt.id} className="text-xs text-gray-400">
                + {opt.option_name}
              </p>
            ))}
          </div>
        ))}
      </div>
      {order.notes && (
        <p className="mt-2 text-xs text-yellow-400">Sipariş Notu: {order.notes}</p>
      )}
    </>
  );
}

export function OrderCustomerInfo({ order }) {
  if (!order?.customer_name && !order?.customer_phone) return null;

  return (
    <div className="mt-3 border-t border-gray-600 pt-2 text-xs text-gray-400">
      {order.customer_name && <p className="font-medium text-gray-300">{order.customer_name}</p>}
      {order.customer_phone && <p className="mt-0.5">{formatPhone(order.customer_phone)}</p>}
    </div>
  );
}

export function StaffOrderAccordionItem({
  expanded,
  onToggle,
  title,
  subtitle,
  meta,
  headerAction,
  children,
}) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-lg border border-gray-600/60 bg-gray-700 transition-colors",
        expanded && "border-gray-500"
      )}
    >
      <div className="flex items-stretch">
        <button
          type="button"
          onClick={onToggle}
          className="flex min-w-0 flex-1 items-center gap-3 p-3 text-left hover:bg-gray-600/40 transition-colors"
        >
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span className="font-bold">{title}</span>
              {meta && <span className="text-sm text-gray-400">{meta}</span>}
            </div>
            {subtitle && <p className="mt-0.5 text-sm text-gray-400">{subtitle}</p>}
          </div>
          <ChevronDown
            className={cn(
              "h-5 w-5 shrink-0 text-gray-400 transition-transform duration-200",
              expanded && "rotate-180"
            )}
          />
        </button>
        {headerAction && (
          <div
            className="flex shrink-0 items-center border-l border-gray-600/60 px-2"
            onClick={(e) => e.stopPropagation()}
          >
            {headerAction}
          </div>
        )}
      </div>
      <div
        className={cn(
          "grid transition-[grid-template-rows] duration-200 ease-out",
          expanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        )}
      >
        <div className="overflow-hidden">
          <div className="border-t border-gray-600 px-3 pb-3 pt-2">{children}</div>
        </div>
      </div>
    </div>
  );
}

export function StaffOrderCard({ order, tableName, scheduledLabel, children }) {
  if (!order) return null;

  return (
    <div className="rounded-lg bg-gray-700 p-3">
      <div className="flex items-center justify-between">
        <span className="font-bold">{order.order_number}</span>
        <span className="text-sm text-gray-400">{tableName || "Paket"}</span>
      </div>
      {scheduledLabel && (
        <p className="mt-1 text-sm text-amber-300">{scheduledLabel}</p>
      )}
      <OrderDetailsContent order={order} />
      {children && <div className="mt-3 flex gap-2">{children}</div>}
    </div>
  );
}
