import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, isToday, isTomorrow, isSameDay } from "date-fns";
import { tr } from "date-fns/locale";

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export function formatPrice(kurus) {
  return new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency: "TRY",
  }).format((kurus || 0) / 100);
}

export function formatPhone(value) {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  if (digits.length <= 4) return digits;
  if (digits.length <= 7) return `${digits.slice(0, 4)} ${digits.slice(4)}`;
  if (digits.length <= 9)
    return `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}`;
  return `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7, 9)} ${digits.slice(9)}`;
}

export function parsePhone(value) {
  return value.replace(/\D/g, "");
}

export function formatCardNumber(value) {
  const digits = value.replace(/\D/g, "").slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, "$1 ").trim();
}

export function parseCardNumber(value) {
  return value.replace(/\D/g, "").slice(0, 16);
}

export function formatCardExpiry(value) {
  const digits = value.replace(/\D/g, "").slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export function parseCardExpiry(value) {
  return value.replace(/\D/g, "").slice(0, 4);
}

export function generateOrderNumber() {
  const now = new Date();
  const date = now.toISOString().slice(2, 10).replace(/-/g, "");
  const random = Math.floor(Math.random() * 9000) + 1000;
  return `QR${date}${random}`;
}

export function getTableLocationLabel(location) {
  const labels = {
    ic_mekan: "İç Mekan",
    dis_mekan: "Dış Mekan",
    bahce: "Bahçe",
    vip: "VIP",
    cam_kenari: "Cam Kenarı",
  };
  return labels[location] || location;
}

export function getOrderStatusLabel(status) {
  const labels = {
    pending: "Bekliyor",
    preparing: "Hazırlanıyor",
    ready: "Hazır",
    delivered: "Teslim Edildi",
    cancelled: "İptal",
  };
  return labels[status] || status;
}

export function getOrderStatusColor(status) {
  const colors = {
    pending: "bg-amber-100 text-amber-800",
    preparing: "bg-blue-100 text-blue-800",
    ready: "bg-green-100 text-green-800",
    delivered: "bg-gray-100 text-gray-800",
    cancelled: "bg-red-100 text-red-800",
  };
  return colors[status] || "bg-gray-100 text-gray-800";
}

export function formatScheduledLabel(isoString) {
  if (!isoString) return "En kısa sürede";

  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "—";

  const timeStr = format(date, "HH:mm", { locale: tr });

  if (isToday(date)) return `Bugün ${timeStr}`;
  if (isTomorrow(date)) return `Yarın ${timeStr}`;
  return format(date, "d MMMM yyyy, HH:mm", { locale: tr });
}

export function isKitchenOrderVisible(queueItem, horizonMinutes) {
  if (!queueItem) return false;

  if (queueItem.status === "preparing" || queueItem.status === "ready") {
    return true;
  }

  const scheduled = queueItem.orders?.scheduled_time;
  if (!scheduled) return true;

  const scheduledDate = new Date(scheduled);
  if (Number.isNaN(scheduledDate.getTime())) return true;

  const diffMs = scheduledDate.getTime() - Date.now();
  if (diffMs <= 0) return true;

  return diffMs <= horizonMinutes * 60 * 1000;
}

export function isEventInSlot(isoTime, date, hour) {
  if (!isoTime) return false;
  const eventDate = new Date(isoTime);
  if (Number.isNaN(eventDate.getTime())) return false;
  return isSameDay(eventDate, date) && eventDate.getHours() === hour;
}
