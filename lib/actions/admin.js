"use server";

import { createClient } from "@/lib/supabase/server";
import { DEFAULT_BUSINESS_ID } from "@/lib/constants";
import { revalidatePath } from "next/cache";

export async function getTablesAdmin(businessId = DEFAULT_BUSINESS_ID) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("restaurant_tables")
    .select("*, qr_codes(*)")
    .eq("business_id", businessId)
    .is("deleted_at", null)
    .order("name");
  return data || [];
}

export async function createTable(businessId, formData) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("restaurant_tables")
    .insert({
      business_id: businessId,
      name: formData.name,
      description: formData.description,
      capacity: formData.capacity,
      location: formData.location,
    })
    .select()
    .single();

  if (error) return { error: error.message };
  revalidatePath("/panel/masalar");
  return { data };
}

export async function updateTable(id, formData) {
  const supabase = await createClient();
  await supabase
    .from("restaurant_tables")
    .update({
      name: formData.name,
      description: formData.description,
      capacity: formData.capacity,
      location: formData.location,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);
  revalidatePath("/panel/masalar");
}

export async function deleteTable(id) {
  const supabase = await createClient();
  await supabase
    .from("restaurant_tables")
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", id);
  revalidatePath("/panel/masalar");
}

export async function saveQrCode(businessId, tableId, qrData, qrImage) {
  const supabase = await createClient();
  const { data: existing, error: findError } = await supabase
    .from("qr_codes")
    .select("id")
    .eq("table_id", tableId)
    .is("deleted_at", null)
    .maybeSingle();

  if (findError) return { error: findError.message };

  const payload = {
    qr_data: qrData,
    qr_image: qrImage,
    updated_at: new Date().toISOString(),
  };

  let error;
  if (existing) {
    ({ error } = await supabase.from("qr_codes").update(payload).eq("id", existing.id));
  } else {
    ({ error } = await supabase.from("qr_codes").insert({
      business_id: businessId,
      table_id: tableId,
      ...payload,
    }));
  }

  if (error) return { error: error.message };

  revalidatePath("/panel/qr");
  return { success: true };
}

export async function getQrCodes(businessId = DEFAULT_BUSINESS_ID) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("qr_codes")
    .select("*, restaurant_tables(name, location)")
    .eq("business_id", businessId)
    .is("deleted_at", null);
  return data || [];
}

export async function getReservations(businessId = DEFAULT_BUSINESS_ID, startDate, endDate) {
  const supabase = await createClient();
  let query = supabase
    .from("reservations")
    .select("*, restaurant_tables(name, capacity)")
    .eq("business_id", businessId)
    .is("deleted_at", null)
    .order("reservation_time");

  if (startDate) query = query.gte("reservation_time", startDate);
  if (endDate) query = query.lte("reservation_time", endDate);

  const { data } = await query;
  return data || [];
}

export async function getDineInOrdersForCalendar(businessId = DEFAULT_BUSINESS_ID) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("orders")
    .select("id, order_number, table_id, customer_name, customer_phone, scheduled_time, status, created_at, restaurant_tables(name)")
    .eq("business_id", businessId)
    .eq("order_type", "dine_in")
    .not("table_id", "is", null)
    .neq("status", "cancelled")
    .is("deleted_at", null)
    .order("scheduled_time", { ascending: true, nullsFirst: false });

  return data || [];
}

export async function createReservation(businessId, formData) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("reservations")
    .insert({
      business_id: businessId,
      table_id: formData.tableId,
      customer_name: formData.customerName,
      customer_phone: formData.customerPhone,
      guest_count: formData.guestCount,
      reservation_time: formData.reservationTime,
      notes: formData.notes,
      status: "confirmed",
    })
    .select()
    .single();

  if (error) return { error: error.message };
  revalidatePath("/panel/rezervasyonlar");
  return { data };
}

export async function updateReservationStatus(id, status) {
  const supabase = await createClient();
  await supabase
    .from("reservations")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", id);
  revalidatePath("/panel/rezervasyonlar");
}

export async function getSettings(businessId = DEFAULT_BUSINESS_ID) {
  const supabase = await createClient();
  const { data: business } = await supabase
    .from("businesses")
    .select("*, business_settings(*)")
    .eq("id", businessId)
    .single();

  return business;
}

export async function updateSettings(businessId, formData) {
  const supabase = await createClient();

  await supabase
    .from("businesses")
    .update({
      name: formData.name,
      phone: formData.phone,
      address: formData.address,
      logo_url: formData.logoUrl,
      updated_at: new Date().toISOString(),
    })
    .eq("id", businessId);

  const settings = {
    order_acceptance: formData.orderAcceptance,
    delivery_service: formData.deliveryService,
    delivery_fee: Math.round(formData.deliveryFee * 100),
    minimum_order_amount: Math.round(formData.minimumOrderAmount * 100),
    opening_time: formData.openingTime,
    closing_time: formData.closingTime,
    updated_at: new Date().toISOString(),
  };

  const existing = await supabase
    .from("business_settings")
    .select("id")
    .eq("business_id", businessId)
    .maybeSingle();

  if (existing.data) {
    await supabase.from("business_settings").update(settings).eq("business_id", businessId);
  } else {
    await supabase.from("business_settings").insert({ business_id: businessId, ...settings });
  }

  revalidatePath("/panel/ayarlar");
  revalidatePath("/");
}

export async function getCashReports(businessId = DEFAULT_BUSINESS_ID, period = "daily") {
  const supabase = await createClient();
  const now = new Date();
  let startDate = new Date();

  if (period === "weekly") startDate.setDate(now.getDate() - 7);
  else if (period === "monthly") startDate.setMonth(now.getMonth() - 1);
  else startDate.setHours(0, 0, 0, 0);

  const { data: orders } = await supabase
    .from("orders")
    .select("id, total_amount, created_at, status")
    .eq("business_id", businessId)
    .gte("created_at", startDate.toISOString())
    .neq("status", "cancelled")
    .is("deleted_at", null);

  const { data: orderItems } = await supabase
    .from("order_items")
    .select("name, quantity, total_price, orders!inner(business_id, created_at, status)")
    .eq("orders.business_id", businessId)
    .gte("orders.created_at", startDate.toISOString())
    .neq("orders.status", "cancelled");

  const completedOrders = orders || [];
  const totalSales = completedOrders.reduce((s, o) => s + (o.total_amount || 0), 0);
  const totalOrders = completedOrders.length;

  const productMap = {};
  (orderItems || []).forEach((item) => {
    productMap[item.name] = (productMap[item.name] || 0) + item.quantity;
  });

  const topProducts = Object.entries(productMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, count]) => ({ name, count }));

  const hourMap = {};
  completedOrders.forEach((o) => {
    if (!o?.created_at) return;
    const date = new Date(o.created_at);
    if (Number.isNaN(date.getTime())) return;
    const h = date.getHours();
    if (h >= 0 && h < 24) hourMap[h] = (hourMap[h] || 0) + 1;
  });

  const busyHours = Object.entries(hourMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([hour, count]) => ({
      hour: `${hour.toString().padStart(2, "0")}:00`,
      count,
    }));

  return {
    totalSales,
    totalOrders,
    averageOrderAmount: totalOrders ? Math.round(totalSales / totalOrders) : 0,
    topProducts,
    busyHours,
  };
}
