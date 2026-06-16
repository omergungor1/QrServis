"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Trash2, Minus, Plus, ArrowLeft } from "lucide-react";
import { MenuImage } from "@/components/menu/menu-image";
import { useCart } from "@/components/providers/cart-provider";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Toast } from "@/components/ui/toast";
import { formatPrice, formatPhone, parsePhone } from "@/lib/utils";
import { ORDER_TYPES } from "@/lib/constants";

export function CartPage({ tables, settings }) {
  const router = useRouter();
  const {
    items,
    removeItem,
    updateQuantity,
    subtotal,
    orderType,
    setOrderType,
    tableId,
    setTableId,
    scheduledTime,
    setScheduledTime,
    deliveryAddress,
    setDeliveryAddress,
    customer,
    saveCustomer,
    hydrated,
  } = useCart();

  const [dateChoice, setDateChoice] = useState("today");
  const [timeChoice, setTimeChoice] = useState("asap");
  const [customTime, setCustomTime] = useState("12:00");
  const [address, setAddress] = useState(
    deliveryAddress || {
      city: "",
      district: "",
      neighborhood: "",
      address: "",
      floor: "",
      apartment: "",
    }
  );
  const [customerForm, setCustomerForm] = useState({ name: "", phone: "" });
  const [toastError, setToastError] = useState("");
  const customerSynced = useRef(false);

  useEffect(() => {
    if (!hydrated || customerSynced.current) return;
    customerSynced.current = true;
    setCustomerForm({
      name: customer.name || "",
      phone: customer.phone || "",
    });
  }, [hydrated, customer.name, customer.phone]);

  const deliveryFee =
    orderType === ORDER_TYPES.DELIVERY
      ? settings?.business_settings?.[0]?.delivery_fee ||
        settings?.business_settings?.delivery_fee ||
        0
      : 0;

  const total = subtotal + deliveryFee;
  const minOrder =
    settings?.business_settings?.[0]?.minimum_order_amount ||
    settings?.business_settings?.minimum_order_amount ||
    0;

  function getScheduledDateTime() {
    const date = new Date();
    if (dateChoice === "tomorrow") date.setDate(date.getDate() + 1);
    else if (dateChoice.startsWith("day")) {
      const offset = parseInt(dateChoice.replace("day", ""));
      date.setDate(date.getDate() + offset);
    }

    if (timeChoice === "asap") {
      date.setMinutes(date.getMinutes() + 30);
    } else {
      const [h, m] = customTime.split(":");
      date.setHours(parseInt(h), parseInt(m), 0, 0);
    }
    return date.toISOString();
  }

  function getCheckoutErrors() {
    const errors = [];
    if (items.length === 0) errors.push("Sepetiniz boş");
    if (customerForm.name.trim().length < 2) {
      errors.push("Ad soyad en az 2 karakter olmalı");
    }
    if (parsePhone(customerForm.phone).length !== 11) {
      errors.push("Geçerli telefon numarası girin (05XX XXX XX XX)");
    }
    if (orderType === ORDER_TYPES.DINE_IN && !tableId) {
      errors.push("Lütfen masa seçin");
    }
    if (orderType === ORDER_TYPES.DELIVERY) {
      if (!address.city?.trim()) errors.push("Teslimat için il girin");
      else if (!address.district?.trim()) errors.push("Teslimat için ilçe girin");
      else if (!address.neighborhood?.trim()) errors.push("Teslimat için mahalle girin");
      else if (!address.address?.trim()) errors.push("Teslimat için açık adres girin");
    }
    if (minOrder > 0 && subtotal < minOrder) {
      errors.push(`Minimum sipariş tutarı ${formatPrice(minOrder)}`);
    }
    return errors;
  }

  function handlePaymentClick() {
    const errors = getCheckoutErrors();
    if (errors.length > 0) {
      setToastError(errors[0]);
      return;
    }
    handleContinue();
    router.push("/odeme");
  }

  function handleContinue() {
    saveCustomer({
      name: customerForm.name,
      phone: parsePhone(customerForm.phone),
    });
    setScheduledTime(getScheduledDateTime());
    if (orderType === ORDER_TYPES.DELIVERY) {
      setDeliveryAddress(address);
    }
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <p className="text-lg font-medium">Sepetiniz boş</p>
        <Link href="/">
          <Button className="mt-4">Menüye Dön</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto min-h-screen max-w-lg bg-background pb-24">
      <Toast message={toastError} onClose={() => setToastError("")} />

      <div className="sticky top-0 z-10 flex items-center gap-3 border-b border-border bg-surface px-4 py-3">
        <Link href="/">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <h1 className="text-lg font-semibold">Sepetim</h1>
      </div>

      <div className="space-y-3 p-4">
        {items.map((item) => (
          <div key={item.key} className="flex gap-3 rounded-xl border bg-white p-3">
            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-gray-100">
              {item.imageUrl ? (
                <MenuImage src={item.imageUrl} alt="" fill className="object-cover" sizes="64px" />
              ) : (
                <div className="flex h-full items-center justify-center">🍽️</div>
              )}
            </div>
            <div className="flex-1">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-medium">{item.name}</h3>
                  {item.options?.length > 0 && (
                    <p className="text-xs text-gray-500">
                      {item.options.map((o) => o.name).join(", ")}
                    </p>
                  )}
                </div>
                <button onClick={() => removeItem(item.key)} className="text-gray-400 hover:text-red-500">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-2 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => updateQuantity(item.key, item.quantity - 1)}
                    className="rounded border p-1"
                  >
                    <Minus className="h-3 w-3" />
                  </button>
                  <span className="text-sm font-medium">{item.quantity}</span>
                  <button
                    onClick={() => updateQuantity(item.key, item.quantity + 1)}
                    className="rounded border p-1"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                </div>
                <span className="font-semibold">
                  {formatPrice(item.totalPrice * item.quantity)}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="border-t bg-white p-4">
        <h2 className="mb-3 font-semibold">Nerede yiyeceksiniz?</h2>
        <div className="grid grid-cols-2 gap-2">
          {[
            { value: ORDER_TYPES.DINE_IN, label: "Dükkanda" },
            { value: ORDER_TYPES.DELIVERY, label: "Paket Servis" },
          ].map((opt) => (
            <button
              key={opt.value}
              onClick={() => setOrderType(opt.value)}
              className={`rounded-lg border p-3 text-sm font-medium transition-colors ${
                orderType === opt.value
                  ? "border-orange-500 bg-orange-50 text-orange-700"
                  : "border-gray-200 hover:border-gray-300"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {orderType === ORDER_TYPES.DINE_IN ? (
        <div className="border-t bg-white p-4 space-y-4">
          <div>
            <Label>Masa Seçimi</Label>
            <Select
              value={tableId}
              onChange={setTableId}
              placeholder="Masa seçin"
              options={tables.map((t) => ({ value: t.id, label: t.name }))}
              className="mt-1"
            />
          </div>
          <div>
            <Label>Tarih</Label>
            <div className="mt-1 flex flex-wrap gap-2">
              {[
                { value: "today", label: "Bugün" },
                { value: "tomorrow", label: "Yarın" },
                ...[2, 3, 4, 5].map((d) => ({
                  value: `day${d}`,
                  label: `+${d} gün`,
                })),
              ].map((d) => (
                <button
                  key={d.value}
                  onClick={() => setDateChoice(d.value)}
                  className={`rounded-lg border px-3 py-1.5 text-sm ${
                    dateChoice === d.value
                      ? "border-orange-500 bg-orange-50"
                      : "border-gray-200"
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <Label>Saat</Label>
            <div className="mt-1 flex gap-2">
              <button
                onClick={() => setTimeChoice("asap")}
                className={`rounded-lg border px-3 py-1.5 text-sm ${
                  timeChoice === "asap"
                    ? "border-orange-500 bg-orange-50"
                    : "border-gray-200"
                }`}
              >
                En Hızlı
              </button>
              <button
                onClick={() => setTimeChoice("custom")}
                className={`rounded-lg border px-3 py-1.5 text-sm ${
                  timeChoice === "custom"
                    ? "border-orange-500 bg-orange-50"
                    : "border-gray-200"
                }`}
              >
                Saat Seç
              </button>
            </div>
            {timeChoice === "custom" && (
              <Input
                type="time"
                value={customTime}
                onChange={(e) => setCustomTime(e.target.value)}
                className="mt-2"
              />
            )}
          </div>
        </div>
      ) : (
        <div className="border-t bg-white p-4 space-y-3">
          <h2 className="font-semibold">Teslimat Adresi</h2>
          {["city", "district", "neighborhood"].map((field) => (
            <div key={field}>
              <Label>
                {field === "city" ? "İl" : field === "district" ? "İlçe" : "Mahalle"}
              </Label>
              <Input
                value={address[field]}
                onChange={(e) => setAddress({ ...address, [field]: e.target.value })}
                className="mt-1"
              />
            </div>
          ))}
          <div>
            <Label>Açık Adres</Label>
            <Input
              value={address.address}
              onChange={(e) => setAddress({ ...address, address: e.target.value })}
              className="mt-1"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Kat (opsiyonel)</Label>
              <Input
                value={address.floor}
                onChange={(e) => setAddress({ ...address, floor: e.target.value })}
                className="mt-1"
              />
            </div>
            <div>
              <Label>Daire (opsiyonel)</Label>
              <Input
                value={address.apartment}
                onChange={(e) => setAddress({ ...address, apartment: e.target.value })}
                className="mt-1"
              />
            </div>
          </div>
          {deliveryFee > 0 && (
            <p className="text-sm text-gray-500">
              Paket servis ücreti: {formatPrice(deliveryFee)}
            </p>
          )}
        </div>
      )}

      <div className="border-t bg-white p-4 space-y-3">
        <h2 className="font-semibold">Müşteri Bilgileri</h2>
        <div>
          <Label>Ad Soyad</Label>
          <Input
            value={customerForm.name}
            onChange={(e) => setCustomerForm({ ...customerForm, name: e.target.value })}
            className="mt-1"
          />
        </div>
        <div>
          <Label>Telefon</Label>
          <Input
            value={formatPhone(customerForm.phone)}
            onChange={(e) =>
              setCustomerForm({ ...customerForm, phone: parsePhone(e.target.value) })
            }
            placeholder="05XX XXX XX XX"
            className="mt-1"
          />
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 border-t border-border bg-surface/95 p-4 shadow-lg backdrop-blur-sm">
        <div className="mx-auto flex max-w-lg items-center justify-between gap-4">
          <div>
            <p className="text-sm text-muted">Toplam</p>
            <p className="text-xl font-bold text-foreground">{formatPrice(total)}</p>
            {minOrder > 0 && subtotal < minOrder && (
              <p className="text-xs text-red-500">
                Min. sipariş: {formatPrice(minOrder)}
              </p>
            )}
          </div>
          <Button type="button" size="lg" onClick={handlePaymentClick}>
            Ödemeye Geç
          </Button>
        </div>
      </div>
    </div>
  );
}
