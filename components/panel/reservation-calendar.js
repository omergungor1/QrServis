"use client";

import { useState, useTransition, useMemo } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Tabs } from "@/components/ui/tabs";
import { createReservation, updateReservationStatus } from "@/lib/actions/admin";
import {
  formatPhone,
  parsePhone,
  formatScheduledLabel,
  isEventInSlot,
  getOrderStatusLabel,
} from "@/lib/utils";
import {
  format,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameDay,
  addDays,
} from "date-fns";
import { tr } from "date-fns/locale";

function getOrderEventTime(order) {
  return order.scheduled_time || order.created_at;
}

function buildCalendarEvents(reservations, dineInOrders) {
  const events = [];

  reservations
    .filter((r) => r.status !== "cancelled")
    .forEach((r) => {
      events.push({
        id: `res-${r.id}`,
        type: "reservation",
        tableId: r.table_id,
        customerName: r.customer_name,
        customerPhone: r.customer_phone,
        time: r.reservation_time,
        tableName: r.restaurant_tables?.name,
        guestCount: r.guest_count,
        status: r.status,
        raw: r,
      });
    });

  dineInOrders.forEach((o) => {
    events.push({
      id: `ord-${o.id}`,
      type: "order",
      tableId: o.table_id,
      customerName: o.customer_name,
      customerPhone: o.customer_phone,
      time: getOrderEventTime(o),
      tableName: o.restaurant_tables?.name,
      orderNumber: o.order_number,
      status: o.status,
      raw: o,
    });
  });

  return events;
}

export function ReservationCalendar({ reservations, dineInOrders = [], tables, businessId }) {
  const [view, setView] = useState("daily");
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showForm, setShowForm] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [form, setForm] = useState({
    tableId: "",
    customerName: "",
    customerPhone: "",
    guestCount: 2,
    reservationTime: "",
    notes: "",
  });

  const calendarEvents = useMemo(
    () => buildCalendarEvents(reservations, dineInOrders),
    [reservations, dineInOrders]
  );

  const weekStart = startOfWeek(selectedDate, { weekStartsOn: 1 });
  const weekDays = eachDayOfInterval({
    start: weekStart,
    end: endOfWeek(selectedDate, { weekStartsOn: 1 }),
  });

  const hours = Array.from({ length: 14 }, (_, i) => i + 9);

  function getEventsForSlot(date, hour, tableId) {
    return calendarEvents.filter(
      (event) =>
        String(event.tableId) === String(tableId) &&
        isEventInSlot(event.time, date, hour)
    );
  }

  function handleSubmit(e) {
    e.preventDefault();
    startTransition(async () => {
      await createReservation(businessId, {
        ...form,
        reservationTime: new Date(form.reservationTime).toISOString(),
        customerPhone: parsePhone(form.customerPhone),
      });
      setShowForm(false);
      window.location.reload();
    });
  }

  const sortedEvents = [...calendarEvents].sort(
    (a, b) => new Date(a.time).getTime() - new Date(b.time).getTime()
  );

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Rezervasyonlar & Siparişler</h1>
        <Button onClick={() => setShowForm(true)}>
          <Plus className="h-4 w-4" /> Yeni Rezervasyon
        </Button>
      </div>

      <div className="mb-4 flex flex-wrap gap-4 text-sm">
        <span className="flex items-center gap-2">
          <span className="inline-block h-4 w-4 rounded bg-red-100 border border-red-200" />
          Rezervasyon
        </span>
        <span className="flex items-center gap-2">
          <span className="inline-block h-4 w-4 rounded bg-blue-100 border border-blue-200" />
          Dükkanda sipariş
        </span>
        <span className="flex items-center gap-2">
          <span className="inline-block h-4 w-4 rounded bg-green-50 border border-green-200" />
          Boş masa
        </span>
      </div>

      <Tabs
        tabs={[
          { value: "daily", label: "Günlük" },
          { value: "weekly", label: "Haftalık" },
        ]}
        activeTab={view}
        onChange={setView}
      />

      <div className="mt-4 flex items-center gap-2">
        <Button variant="outline" size="sm" onClick={() => setSelectedDate(addDays(selectedDate, view === "daily" ? -1 : -7))}>
          ←
        </Button>
        <span className="font-medium">
          {view === "daily"
            ? format(selectedDate, "d MMMM yyyy EEEE", { locale: tr })
            : `${format(weekDays[0], "d MMM", { locale: tr })} - ${format(weekDays[6], "d MMM yyyy", { locale: tr })}`}
        </span>
        <Button variant="outline" size="sm" onClick={() => setSelectedDate(addDays(selectedDate, view === "daily" ? 1 : 7))}>
          →
        </Button>
        <Button variant="outline" size="sm" onClick={() => setSelectedDate(new Date())}>
          Bugün
        </Button>
      </div>

      {view === "daily" ? (
        <div className="mt-4 overflow-x-auto">
          <div className="min-w-[600px]">
            {tables.map((table) => (
              <div key={table.id} className="mb-2 flex border-b">
                <div className="w-24 shrink-0 p-2 text-sm font-medium">{table.name}</div>
                <div className="flex flex-1">
                  {hours.map((hour) => {
                    const slotEvents = getEventsForSlot(selectedDate, hour, table.id);
                    const hasReservation = slotEvents.some((e) => e.type === "reservation");
                    const hasOrder = slotEvents.some((e) => e.type === "order");
                    const occupied = slotEvents.length > 0;

                    let slotClass = "bg-green-50 text-gray-600";
                    if (hasReservation) slotClass = "bg-red-100 text-red-800";
                    else if (hasOrder) slotClass = "bg-blue-100 text-blue-800";

                    return (
                      <div
                        key={hour}
                        className={`flex-1 border-l p-1 text-center text-xs ${slotClass}`}
                        title={slotEvents.map((e) => e.customerName).join(", ")}
                      >
                        {hour}:00
                        {occupied && (
                          <div className="space-y-0.5">
                            {slotEvents.map((event) => (
                              <div key={event.id} className="truncate font-medium">
                                {event.type === "order" && (
                                  <span className="text-[10px] opacity-75">Sip. </span>
                                )}
                                {event.customerName}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-7 gap-1">
          {weekDays.map((day) => {
            const dayEvents = calendarEvents.filter((e) =>
              isSameDay(new Date(e.time), day)
            );
            return (
              <div key={day.toISOString()} className="rounded-lg border p-2">
                <p className="text-center text-sm font-medium">
                  {format(day, "EEE d", { locale: tr })}
                </p>
                <div className="mt-1 space-y-1">
                  {dayEvents.map((event) => (
                    <div
                      key={event.id}
                      className={`rounded px-1 py-0.5 text-xs ${
                        event.type === "reservation"
                          ? "bg-red-100 text-red-800"
                          : "bg-blue-100 text-blue-800"
                      }`}
                    >
                      {format(new Date(event.time), "HH:mm")}{" "}
                      {event.tableName}
                      {event.type === "order" && " (Sip.)"}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="mt-6">
        <h2 className="mb-3 font-semibold">Tüm Rezervasyonlar & Siparişler</h2>
        <div className="space-y-2">
          {sortedEvents.map((event) => (
            <div key={event.id} className="flex items-center justify-between rounded-lg border bg-white p-3">
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-medium">{event.customerName}</p>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                      event.type === "reservation"
                        ? "bg-red-100 text-red-800"
                        : "bg-blue-100 text-blue-800"
                    }`}
                  >
                    {event.type === "reservation" ? "Rezervasyon" : "Sipariş"}
                  </span>
                </div>
                <p className="text-sm text-gray-500">
                  {event.tableName}
                  {event.type === "reservation" && event.guestCount
                    ? ` · ${event.guestCount} kişi`
                    : ""}
                  {event.type === "order" && event.orderNumber
                    ? ` · ${event.orderNumber}`
                    : ""}
                  {event.customerPhone ? ` · ${formatPhone(event.customerPhone)}` : ""}
                </p>
                <p className="text-sm font-medium text-gray-800">
                  {formatScheduledLabel(event.time)}
                </p>
                {event.type === "order" && (
                  <p className="text-xs text-gray-400">
                    Durum: {getOrderStatusLabel(event.status)}
                  </p>
                )}
              </div>
              {event.type === "reservation" && event.status === "confirmed" && (
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() =>
                    startTransition(async () => {
                      await updateReservationStatus(event.raw.id, "cancelled");
                      window.location.reload();
                    })
                  }
                >
                  İptal
                </Button>
              )}
            </div>
          ))}
          {sortedEvents.length === 0 && (
            <p className="py-8 text-center text-gray-500">Kayıt bulunamadı</p>
          )}
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form onSubmit={handleSubmit} className="w-full max-w-md space-y-3 rounded-xl bg-white p-6">
            <h2 className="text-lg font-semibold">Yeni Rezervasyon</h2>
            <div>
              <Label>Masa</Label>
              <Select
                value={form.tableId}
                onChange={(v) => setForm({ ...form, tableId: v })}
                options={tables.map((t) => ({ value: t.id, label: `${t.name} (${t.capacity} kişi)` }))}
                placeholder="Masa seçin"
                className="mt-1"
              />
            </div>
            <div>
              <Label>Ad Soyad</Label>
              <Input value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })} required className="mt-1" />
            </div>
            <div>
              <Label>Telefon</Label>
              <Input value={formatPhone(form.customerPhone)} onChange={(e) => setForm({ ...form, customerPhone: parsePhone(e.target.value) })} required className="mt-1" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Kişi Sayısı</Label>
                <Input type="number" value={form.guestCount} onChange={(e) => setForm({ ...form, guestCount: parseInt(e.target.value) })} className="mt-1" />
              </div>
              <div>
                <Label>Tarih/Saat</Label>
                <Input type="datetime-local" value={form.reservationTime} onChange={(e) => setForm({ ...form, reservationTime: e.target.value })} required className="mt-1" />
              </div>
            </div>
            <div className="flex gap-2">
              <Button type="submit" disabled={isPending}>Kaydet</Button>
              <Button type="button" variant="outline" onClick={() => setShowForm(false)}>İptal</Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
