"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CreditCard, Lock } from "lucide-react";
import { useCart } from "@/components/providers/cart-provider";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { createOrder } from "@/lib/actions/orders";
import { formatPrice, formatCardNumber, formatCardExpiry } from "@/lib/utils";
import { TIP_OPTIONS, ORDER_TYPES } from "@/lib/constants";

export function PaymentPage({ settings }) {
  const router = useRouter();
  const {
    items,
    subtotal,
    orderType,
    tableId,
    scheduledTime,
    deliveryAddress,
    customer,
    saveCustomer,
    clearCart,
  } = useCart();

  const [loading, setLoading] = useState(false);
  const [tipPercent, setTipPercent] = useState(0);
  const [card, setCard] = useState({
    cardHolder: "",
    cardNumber: "",
    expiry: "",
    cvv: "",
  });

  const deliveryFee =
    orderType === ORDER_TYPES.DELIVERY
      ? settings?.business_settings?.[0]?.delivery_fee ||
        settings?.business_settings?.delivery_fee ||
        0
      : 0;

  const tipAmount = Math.round((subtotal * tipPercent) / 100);
  const total = subtotal + deliveryFee + tipAmount;

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);

    try {
      const order = await createOrder({
        customerName: customer.name,
        customerPhone: customer.phone,
        orderType,
        tableId: orderType === ORDER_TYPES.DINE_IN ? tableId : null,
        scheduledTime,
        subtotal,
        deliveryFee,
        tipPercent,
        tipAmount,
        totalAmount: total,
        cardHolder: card.cardHolder,
        deliveryAddress:
          orderType === ORDER_TYPES.DELIVERY
            ? {
                city: deliveryAddress.city,
                district: deliveryAddress.district,
                neighborhood: deliveryAddress.neighborhood,
                address: deliveryAddress.address,
                floor: deliveryAddress.floor,
                apartment: deliveryAddress.apartment,
              }
            : null,
        items: items.map((item) => ({
          menuItemId: item.menuItemId,
          name: item.name,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          totalPrice: item.totalPrice,
          notes: item.notes,
          options: item.options,
        })),
      });

      saveCustomer({ name: customer.name, phone: customer.phone });
      clearCart();
      router.push(`/basarili?orderId=${order.id}`);
    } catch (err) {
      alert("Sipariş oluşturulamadı: " + err.message);
    } finally {
      setLoading(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <p>Sepetiniz boş</p>
        <Link href="/"><Button className="mt-4">Menüye Dön</Button></Link>
      </div>
    );
  }

  return (
    <div className="mx-auto min-h-screen max-w-lg pb-8">
      <div className="flex items-center gap-3 border-b bg-white px-4 py-3">
        <Link href="/sepet"><ArrowLeft className="h-5 w-5" /></Link>
        <h1 className="text-lg font-semibold">Ödeme</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 p-4">
        <div className="rounded-xl border bg-white p-4 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-gray-400" />
            <h2 className="font-semibold">Kart Bilgileri</h2>
            <Lock className="ml-auto h-4 w-4 text-green-500" />
          </div>

          <div className="space-y-3">
            <div>
              <Label>Kart Sahibi</Label>
              <Input
                value={card.cardHolder}
                onChange={(e) => setCard({ ...card, cardHolder: e.target.value })}
                placeholder="Ad Soyad"
                required
                className="mt-1"
              />
            </div>
            <div>
              <Label>Kart Numarası</Label>
              <Input
                value={formatCardNumber(card.cardNumber)}
                onChange={(e) =>
                  setCard({ ...card, cardNumber: e.target.value.replace(/\D/g, "").slice(0, 16) })
                }
                placeholder="0000 0000 0000 0000"
                inputMode="numeric"
                autoComplete="cc-number"
                required
                className="mt-1"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Son Kullanma</Label>
                <Input
                  value={formatCardExpiry(card.expiry)}
                  onChange={(e) =>
                    setCard({ ...card, expiry: e.target.value.replace(/\D/g, "").slice(0, 4) })
                  }
                  placeholder="AA/YY"
                  inputMode="numeric"
                  autoComplete="cc-exp"
                  required
                  className="mt-1"
                />
              </div>
              <div>
                <Label>CVV</Label>
                <Input
                  value={card.cvv}
                  onChange={(e) =>
                    setCard({ ...card, cvv: e.target.value.replace(/\D/g, "").slice(0, 4) })
                  }
                  placeholder="000"
                  required
                  className="mt-1"
                />
              </div>
            </div>
          </div>
          <p className="mt-3 text-xs text-gray-400">
            Bu bir test ödeme sistemidir. Gerçek ödeme alınmaz.
          </p>
        </div>

        <div className="rounded-xl border bg-white p-4">
          <h2 className="mb-3 font-semibold">Bahşiş</h2>
          <div className="grid grid-cols-4 gap-2">
            {TIP_OPTIONS.map((tip) => (
              <button
                key={tip.value}
                type="button"
                onClick={() => setTipPercent(tip.value)}
                className={`rounded-lg border py-2 text-sm font-medium ${
                  tipPercent === tip.value
                    ? "border-orange-500 bg-orange-50 text-orange-700"
                    : "border-gray-200"
                }`}
              >
                {tip.label}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl border bg-white p-4">
          <h2 className="mb-3 font-semibold">Sipariş Özeti</h2>
          {items.map((item) => (
            <div key={item.key} className="flex justify-between py-1 text-sm">
              <span>
                {item.quantity}x {item.name}
              </span>
              <span>{formatPrice(item.totalPrice * item.quantity)}</span>
            </div>
          ))}
          {deliveryFee > 0 && (
            <div className="flex justify-between py-1 text-sm text-gray-500">
              <span>Paket Servis</span>
              <span>{formatPrice(deliveryFee)}</span>
            </div>
          )}
          {tipAmount > 0 && (
            <div className="flex justify-between py-1 text-sm text-gray-500">
              <span>Bahşiş (%{tipPercent})</span>
              <span>{formatPrice(tipAmount)}</span>
            </div>
          )}
          <div className="mt-2 flex justify-between border-t pt-2 font-bold">
            <span>Toplam</span>
            <span className="text-orange-600">{formatPrice(total)}</span>
          </div>
        </div>

        <Button type="submit" size="lg" className="w-full" disabled={loading}>
          {loading ? "İşleniyor..." : "Siparişi Tamamla"}
        </Button>
      </form>
    </div>
  );
}
