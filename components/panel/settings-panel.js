"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Toast } from "@/components/ui/toast";
import { updateSettings } from "@/lib/actions/admin";

export function SettingsPanel({ business, businessId }) {
  const settings = business?.business_settings?.[0] || business?.business_settings || {};
  const [isPending, startTransition] = useTransition();
  const [successMessage, setSuccessMessage] = useState("");
  const [form, setForm] = useState({
    name: business?.name || "",
    phone: business?.phone || "",
    address: business?.address || "",
    logoUrl: business?.logo_url || "",
    orderAcceptance: settings.order_acceptance ?? true,
    deliveryService: settings.delivery_service ?? true,
    deliveryFee: (settings.delivery_fee || 0) / 100,
    minimumOrderAmount: (settings.minimum_order_amount || 0) / 100,
    openingTime: settings.opening_time?.slice(0, 5) || "09:00",
    closingTime: settings.closing_time?.slice(0, 5) || "23:00",
  });

  function handleSubmit(e) {
    e.preventDefault();
    startTransition(async () => {
      await updateSettings(businessId, form);
      setSuccessMessage("Ayarlar kaydedildi");
    });
  }

  return (
    <div>
      <Toast
        message={successMessage}
        variant="success"
        onClose={() => setSuccessMessage("")}
      />
      <h1 className="mb-6 text-2xl font-bold">Ayarlar</h1>

      <form onSubmit={handleSubmit} className="max-w-2xl space-y-6">
        <div className="rounded-xl border bg-white p-4 space-y-3">
          <h2 className="font-semibold">İşletme Bilgileri</h2>
          <div>
            <Label>Restoran Adı</Label>
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1" />
          </div>
          <div>
            <Label>Telefon</Label>
            <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="mt-1" />
          </div>
          <div>
            <Label>Adres</Label>
            <Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="mt-1" />
          </div>
          <div>
            <Label>Logo URL</Label>
            <Input value={form.logoUrl} onChange={(e) => setForm({ ...form, logoUrl: e.target.value })} className="mt-1" />
          </div>
        </div>

        <div className="rounded-xl border bg-white p-4 space-y-3">
          <h2 className="font-semibold">Sipariş Ayarları</h2>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={form.orderAcceptance} onChange={(e) => setForm({ ...form, orderAcceptance: e.target.checked })} />
            Sipariş Alımı Açık
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={form.deliveryService} onChange={(e) => setForm({ ...form, deliveryService: e.target.checked })} />
            Paket Servis Açık
          </label>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Paket Servis Ücreti (TL)</Label>
              <Input type="number" step="0.01" value={form.deliveryFee} onChange={(e) => setForm({ ...form, deliveryFee: parseFloat(e.target.value) })} className="mt-1" />
            </div>
            <div>
              <Label>Minimum Sipariş (TL)</Label>
              <Input type="number" step="0.01" value={form.minimumOrderAmount} onChange={(e) => setForm({ ...form, minimumOrderAmount: parseFloat(e.target.value) })} className="mt-1" />
            </div>
          </div>
        </div>

        <div className="rounded-xl border bg-white p-4 space-y-3">
          <h2 className="font-semibold">Çalışma Saatleri</h2>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Açılış</Label>
              <Input type="time" value={form.openingTime} onChange={(e) => setForm({ ...form, openingTime: e.target.value })} className="mt-1" />
            </div>
            <div>
              <Label>Kapanış</Label>
              <Input type="time" value={form.closingTime} onChange={(e) => setForm({ ...form, closingTime: e.target.value })} className="mt-1" />
            </div>
          </div>
        </div>

        <Button type="submit" disabled={isPending}>Kaydet</Button>
      </form>
    </div>
  );
}
