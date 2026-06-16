export const ORDER_STATUSES = ["pending", "preparing", "ready", "delivered", "cancelled"];

export const ORDER_TYPES = {
  DINE_IN: "dine_in",
  DELIVERY: "delivery",
};

export const USER_ROLES = {
  ADMIN: "admin",
  KITCHEN: "kitchen",
  WAITER: "waiter",
};

export const TABLE_LOCATIONS = [
  { value: "ic_mekan", label: "İç Mekan" },
  { value: "dis_mekan", label: "Dış Mekan" },
  { value: "bahce", label: "Bahçe" },
  { value: "vip", label: "VIP" },
  { value: "cam_kenari", label: "Cam Kenarı" },
];

export const TIP_OPTIONS = [
  { value: 0, label: "Yok" },
  { value: 5, label: "%5" },
  { value: 10, label: "%10" },
  { value: 15, label: "%15" },
];

export const TAG_COLORS = {
  Organik: "bg-green-100 text-green-700",
  Vegan: "bg-emerald-100 text-emerald-700",
  Acılı: "bg-red-100 text-red-700",
  Glutensiz: "bg-yellow-100 text-yellow-700",
  Doğal: "bg-blue-100 text-blue-700",
};

export const DEFAULT_BUSINESS_ID =
  process.env.NEXT_PUBLIC_DEFAULT_BUSINESS_ID ||
  "f0000000-0000-0000-0000-000000000001";

export const KITCHEN_HORIZON_OPTIONS = [
  { value: 15, label: "15 dk" },
  { value: 30, label: "30 dk" },
  { value: 45, label: "45 dk" },
  { value: 60, label: "60 dk" },
  { value: 90, label: "90 dk" },
  { value: 120, label: "120 dk" },
];
