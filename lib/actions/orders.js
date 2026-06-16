"use server";

import { createClient } from "@/lib/supabase/server";
import { DEFAULT_BUSINESS_ID } from "@/lib/constants";
import { generateOrderNumber } from "@/lib/utils";
import { revalidatePath } from "next/cache";

export async function getBusiness(businessId = DEFAULT_BUSINESS_ID) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("businesses")
    .select("*, business_settings(*)")
    .eq("id", businessId)
    .is("deleted_at", null)
    .single();
  return data;
}

export async function getCategories(businessId = DEFAULT_BUSINESS_ID) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("categories")
    .select("*")
    .eq("business_id", businessId)
    .is("deleted_at", null)
    .order("sort_order");
  return data || [];
}

export async function getMenuItems(businessId = DEFAULT_BUSINESS_ID) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("menu_items")
    .select(`
      *,
      categories(id, name),
      menu_item_tags(tag),
      menu_item_option_groups(
        option_groups(
          id, name, is_required, max_selections,
          option_items(id, name, price_modifier, sort_order)
        )
      )
    `)
    .eq("business_id", businessId)
    .eq("is_active", true)
    .is("deleted_at", null)
    .order("name");
  return data || [];
}

export async function getTables(businessId = DEFAULT_BUSINESS_ID) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("restaurant_tables")
    .select("*")
    .eq("business_id", businessId)
    .is("deleted_at", null)
    .order("name");
  return data || [];
}

export async function createOrder(orderData) {
  const supabase = await createClient();
  const orderNumber = generateOrderNumber();

  const { data: order, error } = await supabase
    .from("orders")
    .insert({
      business_id: orderData.businessId || DEFAULT_BUSINESS_ID,
      order_number: orderNumber,
      table_id: orderData.tableId || null,
      customer_name: orderData.customerName,
      customer_phone: orderData.customerPhone,
      order_type: orderData.orderType,
      status: "pending",
      scheduled_time: orderData.scheduledTime || null,
      subtotal: orderData.subtotal,
      delivery_fee: orderData.deliveryFee || 0,
      tip_percent: orderData.tipPercent || 0,
      tip_amount: orderData.tipAmount || 0,
      total_amount: orderData.totalAmount,
      notes: orderData.notes || null,
    })
    .select()
    .single();

  if (error) throw new Error(error.message);

  if (orderData.items?.length) {
    const orderItems = orderData.items.map((item) => ({
      order_id: order.id,
      menu_item_id: item.menuItemId,
      name: item.name,
      quantity: item.quantity,
      unit_price: item.unitPrice,
      total_price: item.totalPrice,
      notes: item.notes || null,
    }));

    const { data: insertedItems, error: itemsError } = await supabase
      .from("order_items")
      .insert(orderItems)
      .select();

    if (itemsError) throw new Error(itemsError.message);

    const allOptions = [];
    orderData.items.forEach((item, index) => {
      if (item.options?.length && insertedItems?.[index]) {
        item.options.forEach((opt) => {
          allOptions.push({
            order_item_id: insertedItems[index].id,
            option_name: opt.name,
            price_modifier: opt.priceModifier || 0,
          });
        });
      }
    });

    if (allOptions.length) {
      await supabase.from("order_item_options").insert(allOptions);
    }
  }

  if (orderData.deliveryAddress) {
    await supabase.from("delivery_addresses").insert({
      order_id: order.id,
      ...orderData.deliveryAddress,
    });
  }

  await supabase.from("payments").insert({
    order_id: order.id,
    amount: orderData.totalAmount,
    tip_amount: orderData.tipAmount || 0,
    payment_method: "card",
    status: "completed",
    card_holder: orderData.cardHolder || null,
  });

  await supabase.from("kitchen_queue").insert({
    order_id: order.id,
    business_id: order.business_id,
    status: "pending",
  });

  revalidatePath("/panel");
  revalidatePath("/mutfak");

  return order;
}

export async function getOrdersByPhone(phone) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("orders")
    .select(`
      *,
      restaurant_tables(name),
      order_items(*, order_item_options(*))
    `)
    .eq("customer_phone", phone)
    .is("deleted_at", null)
    .order("created_at", { ascending: false });
  return data || [];
}

export async function getOrderById(orderId) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("orders")
    .select(`
      *,
      restaurant_tables(name),
      order_items(*, order_item_options(*)),
      delivery_addresses(*)
    `)
    .eq("id", orderId)
    .single();
  return data;
}

export async function getPanelOrders(businessId = DEFAULT_BUSINESS_ID, status) {
  const supabase = await createClient();
  let query = supabase
    .from("orders")
    .select(`
      *,
      restaurant_tables(name),
      order_items(*, order_item_options(*))
    `)
    .eq("business_id", businessId)
    .is("deleted_at", null)
    .order("created_at", { ascending: false });

  if (status) query = query.eq("status", status);

  const { data } = await query;
  return data || [];
}

export async function updateOrderStatus(orderId, status) {
  const supabase = await createClient();
  const updates = { status, updated_at: new Date().toISOString() };

  const { data: order } = await supabase
    .from("orders")
    .update(updates)
    .eq("id", orderId)
    .select()
    .single();

  if (status === "preparing") {
    await supabase
      .from("kitchen_queue")
      .update({ status: "preparing", updated_at: new Date().toISOString() })
      .eq("order_id", orderId);
  }

  if (status === "ready") {
    const now = new Date().toISOString();
    await supabase
      .from("kitchen_queue")
      .update({ status: "ready", ready_at: now, updated_at: now })
      .eq("order_id", orderId);

    const existing = await supabase
      .from("waiter_tasks")
      .select("id")
      .eq("order_id", orderId)
      .maybeSingle();

    if (!existing.data) {
      await supabase.from("waiter_tasks").insert({
        order_id: orderId,
        business_id: order?.business_id,
        table_id: order?.table_id,
        status: "ready",
        ready_at: now,
      });
    }
  }

  if (status === "delivered") {
    await supabase
      .from("waiter_tasks")
      .update({
        status: "delivered",
        delivered_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq("order_id", orderId);
  }

  revalidatePath("/panel");
  revalidatePath("/panel/siparisler");
  revalidatePath("/mutfak");
  revalidatePath("/garson");

  return order;
}

export async function getDashboardStats(businessId = DEFAULT_BUSINESS_ID) {
  const supabase = await createClient();
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const { data: todayOrders } = await supabase
    .from("orders")
    .select("id, status, total_amount, table_id")
    .eq("business_id", businessId)
    .gte("created_at", today.toISOString())
    .is("deleted_at", null);

  const orders = (todayOrders || []).filter((o) => o.status !== "cancelled");

  const { data: reservations } = await supabase
    .from("reservations")
    .select("*, restaurant_tables(name)")
    .eq("business_id", businessId)
    .gte("reservation_time", new Date().toISOString())
    .lte(
      "reservation_time",
      new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
    )
    .eq("status", "confirmed")
    .is("deleted_at", null)
    .order("reservation_time")
    .limit(5);

  const activeTableIds = new Set(
    orders
      .filter((o) => ["pending", "preparing", "ready"].includes(o.status))
      .map((o) => o.table_id)
      .filter(Boolean)
  );

  return {
    todayOrderCount: orders.length,
    pendingCount: orders.filter((o) => o.status === "pending").length,
    preparingCount: orders.filter((o) => o.status === "preparing").length,
    dailyRevenue: orders.reduce((sum, o) => sum + (o.total_amount || 0), 0),
    occupiedTables: activeTableIds.size,
    upcomingReservations: reservations || [],
    hourlyOrders: getHourlyBreakdown(orders),
  };
}

function getHourlyBreakdown(orders) {
  const hours = Array.from({ length: 24 }, (_, i) => ({
    hour: `${i.toString().padStart(2, "0")}:00`,
    count: 0,
  }));

  (orders || []).forEach((o) => {
    if (!o?.created_at) return;
    const date = new Date(o.created_at);
    if (Number.isNaN(date.getTime())) return;
    const h = date.getHours();
    if (h >= 0 && h < 24) hours[h].count++;
  });

  return hours.filter((h) => h.count > 0 || parseInt(h.hour, 10) >= 9);
}

export async function getKitchenQueue(businessId = DEFAULT_BUSINESS_ID) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("kitchen_queue")
    .select(`
      *,
      orders(
        id, order_number, status, notes, table_id, scheduled_time,
        restaurant_tables(name),
        order_items(*, order_item_options(*))
      )
    `)
    .eq("business_id", businessId)
    .in("status", ["pending", "preparing", "ready"])
    .is("deleted_at", null)
    .order("created_at");

  return data || [];
}

export async function updateKitchenStatus(queueId, status, orderId) {
  const supabase = await createClient();
  const now = new Date().toISOString();

  await supabase
    .from("kitchen_queue")
    .update({ status, updated_at: now, ...(status === "ready" ? { ready_at: now } : {}) })
    .eq("id", queueId);

  const orderStatus = status === "pending" ? "pending" : status === "preparing" ? "preparing" : "ready";
  await updateOrderStatus(orderId, orderStatus);

  revalidatePath("/mutfak");
  revalidatePath("/garson");
  return { success: true };
}

export async function getWaiterTasks(businessId = DEFAULT_BUSINESS_ID, tableId) {
  const supabase = await createClient();
  let query = supabase
    .from("waiter_tasks")
    .select(`
      *,
      orders(
        id, order_number, customer_name, customer_phone,
        restaurant_tables(name),
        order_items(*, order_item_options(*))
      ),
      restaurant_tables(name)
    `)
    .eq("business_id", businessId)
    .in("status", ["ready", "serving"])
    .is("deleted_at", null)
    .order("ready_at");

  if (tableId) query = query.eq("table_id", tableId);

  const { data } = await query;
  return data || [];
}

export async function updateWaiterTaskStatus(taskId, status, orderId) {
  const supabase = await createClient();
  const now = new Date().toISOString();
  const updates = { status, updated_at: now };

  if (status === "serving") updates.served_at = now;
  if (status === "delivered") updates.delivered_at = now;

  await supabase.from("waiter_tasks").update(updates).eq("id", taskId);

  if (status === "delivered") {
    await updateOrderStatus(orderId, "delivered");
  }

  revalidatePath("/garson");
  return { success: true };
}
