import { z } from "zod";

export const customerSchema = z.object({
  customerName: z.string().min(2, "Ad soyad en az 2 karakter olmalı"),
  customerPhone: z
    .string()
    .regex(/^05\d{9}$/, "Geçerli bir telefon numarası girin (05XX XXX XX XX)"),
});

export const deliveryAddressSchema = z.object({
  city: z.string().min(2, "İl gerekli"),
  district: z.string().min(2, "İlçe gerekli"),
  neighborhood: z.string().min(2, "Mahalle gerekli"),
  address: z.string().min(5, "Açık adres gerekli"),
  floor: z.string().optional(),
  apartment: z.string().optional(),
});

export const paymentSchema = z.object({
  cardHolder: z.string().min(3, "Kart sahibi gerekli"),
  cardNumber: z
    .string()
    .regex(/^\d{16}$/, "Kart numarası 16 haneli olmalı"),
  expiry: z.string().regex(/^\d{2}\/\d{2}$/, "AA/YY formatında girin"),
  cvv: z.string().regex(/^\d{3,4}$/, "CVV 3-4 haneli olmalı"),
  tipPercent: z.number().min(0).max(100),
});

export const menuItemSchema = z.object({
  name: z.string().min(2, "Ürün adı gerekli"),
  description: z.string().optional(),
  price: z.number().min(0, "Fiyat 0 veya üzeri olmalı"),
  categoryId: z.string().uuid("Kategori seçin"),
  imageUrl: z.string().url().optional().or(z.literal("")),
  isActive: z.boolean().default(true),
  outOfStock: z.boolean().default(false),
  tags: z.array(z.string()).optional(),
});

export const categorySchema = z.object({
  name: z.string().min(2, "Kategori adı gerekli"),
  sortOrder: z.number().int().min(0).default(0),
});

export const tableSchema = z.object({
  name: z.string().min(1, "Masa adı gerekli"),
  description: z.string().optional(),
  capacity: z.number().int().min(1, "Kapasite en az 1 olmalı"),
  location: z.enum(["ic_mekan", "dis_mekan", "bahce", "vip", "cam_kenari"]),
});

export const reservationSchema = z.object({
  tableId: z.string().uuid("Masa seçin"),
  customerName: z.string().min(2, "Ad soyad gerekli"),
  customerPhone: z.string().regex(/^05\d{9}$/, "Geçerli telefon girin"),
  guestCount: z.number().int().min(1).max(20),
  reservationTime: z.string().min(1, "Tarih ve saat gerekli"),
  notes: z.string().optional(),
});

export const settingsSchema = z.object({
  name: z.string().min(2, "Restoran adı gerekli"),
  phone: z.string().optional(),
  address: z.string().optional(),
  logoUrl: z.string().optional(),
  orderAcceptance: z.boolean(),
  deliveryService: z.boolean(),
  deliveryFee: z.number().min(0),
  minimumOrderAmount: z.number().min(0),
  openingTime: z.string(),
  closingTime: z.string(),
});

export const loginSchema = z.object({
  email: z.string().email("Geçerli e-posta girin"),
  password: z.string().min(6, "Şifre en az 6 karakter olmalı"),
});

export const optionGroupSchema = z.object({
  name: z.string().min(2, "Grup adı gerekli"),
  isRequired: z.boolean().default(false),
  maxSelections: z.number().int().min(1).default(1),
});

export const optionItemSchema = z.object({
  name: z.string().min(1, "Opsiyon adı gerekli"),
  priceModifier: z.number().default(0),
  sortOrder: z.number().int().default(0),
});
