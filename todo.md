# QRServis - Restoran QR Sipariş, Rezervasyon, Mutfak ve Garson Yönetim Sistemi

Bu proje "QRServis" isimli SaaS restoran yönetim platformudur.

Veri tabanı bağlantısı için .env içine bilgileri ekledim: NEXT_PUBLIC_SUPABASE_URL, 
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY -> başka bağlantı için bir bilgiye ihtiyacın varsa (anon key gibi) bana bildir ekleyeyim

tablo detayları ana dizin altında db.sql içinde tüm tablolar var. İstediğin tabloları gerekli görürsen güncelleyebilirsin. İçerilne migration ile data doldurabilirsin. Gerekli sql leri bana yazman yeterli. 

Supabase psql, auth ve storage kullanıyoruz. Garson ve mutfan ekranlarına anlık data yansıması gerekiyor. Bunun için supabase psql realtime tablo kullanabilirsin. Restorant işletme panelinde sadece login olacak, kayıt olmayacak. Restorantlara hesabı ben manuel supa dan açacağım. 

Amaç:

* Restoran müşterilerinin QR kod veya web sitesi üzerinden sipariş verebilmesi
* Restoran müşterilerinin masa rezervasyonu yapabilmesi
* Paket servis siparişi verebilmesi
* Online ödeme yapabilmesi
* Restoranların siparişlerini, menülerini, masalarını ve rezervasyonlarını yönetebilmesi
* Mutfak personelinin siparişleri hazırlayabilmesi
* Garsonların hazır siparişleri masalara servis edebilmesi

Sistem tamamen responsive olacaktır.

Mobil öncelikli (Mobile First) tasarım uygulanmalıdır.

Teknolojiler:

Frontend:

* Next.js App Router
* TypeScript
* TailwindCSS
* Shadcn UI
* React Hook Form
* Zod
* Tanstack Query

Backend:

* Next.js Server Actions
* Supabase PostgreSQL
* Supabase Auth
* Supabase Storage
* Supabase Realtime

Tasarım:

* Modern
* Minimal
* Hızlı
* Yemeksepeti ve GetirYemek benzeri UX
* Telefonlarda kusursuz çalışmalı
* Tablet ve masaüstünde yönetim panelleri rahat kullanılmalı

---

## KULLANICI AKIŞI

Ana sayfa doğrudan menü listesi ile açılmalıdır.

Üst alan:

* Logo
* Arama
* Hamburger Menü
* Sepet Butonu

Kategori sekmeleri sticky olmalıdır.

Örnek:

* Kahvaltı
* Ana Yemekler
* Tatlılar
* İçecekler

---

## ÜRÜN LİSTESİ

Kart görünümü:

* Görsel
* Ürün adı
* Açıklama
* Fiyat
* Etiketler
* Sepete Ekle

Etiket örnekleri:

* Organik
* Vegan
* Acılı
* Glutensiz
* Doğal

---

## ÜRÜN DETAY MODALI

Bottom Sheet kullanılmalıdır.

İçerik:

* Büyük görsel
* Açıklama
* Fiyat

Opsiyon Grupları:

Boyut:

* Küçük
* Orta (+ ücret)
* Büyük (+ ücret)

Ekstralar:

* Extra Tavuk
* Kaşar
* Avokado
* Sos

Not Alanı:

* Kullanıcı özel not bırakabilir

Adet Seçici:

* +
* *

Sepete Ekle

Sepete eklenince modal kapanmalıdır.

---

## SEPET

Ürünler:

* Görsel
* Ad
* Opsiyonlar
* Adet
* Tutar

Sil butonu bulunmalıdır.

Alt bölüm:

"Nerede yiyeceksiniz?"

Seçenekler:

1. Dükkanda
2. Paket Servis

---

## DÜKKANDA

Masa seçimi

Tarih seçimi

Bugün
Yarın
+5 gün

Saat seçimi

* En Hızlı
* Saat Seç

---

## PAKET SERVİS

Adres Formu:

* İl
* İlçe
* Mahalle
* Açık Adres

İsteğe bağlı:

* Kat
* Daire

Sipariş toplamına paket servis ücreti eklenmelidir.

Paket servis ücreti işletme tarafından belirlenmelidir.

---

## MÜŞTERİ BİLGİLERİ

* Ad Soyad
* Telefon

Telefon formatı:

05XX XXX XX XX

Bilgiler LocalStorage içerisinde saklanmalıdır.

Bir sonraki siparişte otomatik dolmalıdır.

---

## ÖDEME SAYFASI

Stripe benzeri tasarım yapılmalıdır.

Şimdilik Fake Payment kullanılacaktır.

Alanlar:

* Kart Sahibi
* Kart Numarası
* Son Kullanma Tarihi
* CVV

Bahşiş:

* Yok
* %5
* %10
* %15

Sipariş Özeti

Toplam

Siparişi Tamamla

---

## BAŞARILI SAYFASI

Göster:

* Sipariş Numarası
* Tarih
* Saat
* Masa
* Siparişler
* Toplam

Butonlar:

* Menüye Dön
* Siparişlerim

---

## SİPARİŞ GEÇMİŞİ

Kullanıcı login olmadan çalışmalıdır.

Telefon numarası ile siparişler görüntülenebilmelidir.

---

## İŞLETME YÖNETİM PANELİ

Supabase Auth kullanılacaktır.

Roller:

* Admin
* Mutfak
* Garson

Sidebar:

* Dashboard
* Siparişler
* Rezervasyonlar
* Menü Yönetimi
* Kategori Yönetimi
* Masa Yönetimi
* QR Yönetimi
* Mutfak Ekranı
* Garson Ekranı
* Kasa Raporları
* Ayarlar

---

## DASHBOARD

Kartlar:

* Bugünkü Sipariş
* Bekleyen Sipariş
* Hazırlanan Sipariş
* Günlük Ciro
* Dolu Masa
* Yaklaşan Rezervasyon

Grafikler:

* Saatlik Sipariş
* Günlük Satış

---

## SİPARİŞ PANELİ

Sekmeler:

* Bekliyor
* Hazırlanıyor
* Hazır
* Teslim Edildi
* İptal

Kartlarda:

* Sipariş No
* Masa
* Müşteri
* Sipariş Saati
* Ürünler

Hızlı Durum Değişikliği:

Bekliyor
→ Hazırlanıyor
→ Hazır
→ Teslim Edildi

---

## REZERVASYON TAKVİMİ

Google Calendar benzeri görünüm.

Günlük
Haftalık

Masa bazlı rezervasyon görünmeli.

Dolu zamanlar kırmızı görünmelidir.

---

## MENÜ YÖNETİMİ

CRUD

Alanlar:

* Ad
* Açıklama
* Fiyat
* Görsel
* Kategori
* Etiketler
* Aktif/Pasif
* Stokta Yok

---

## OPSİYON YÖNETİMİ

Örnek:

Boyut

* Küçük
* Orta
* Büyük

Ekstralar

* Kaşar
* Tavuk
* Avokado

Opsiyonlar ürünlere bağlanmalıdır.

---

## MASA YÖNETİMİ

Alanlar:

* Masa Adı
* Açıklama
* Kapasite

Konum:

* İç Mekan
* Dış Mekan
* Bahçe
* VIP
* Cam Kenarı

QR oluşturulabilmelidir.

---

## QR YÖNETİMİ

Her masa için QR üret.

İşlemler:

* Görüntüle
* PNG İndir
* PDF İndir
* Yazdır

---

## MUTFAK PANELİ

Mutfak kullanıcıları giriş yapabilir.

Sadece mutfak ekranını görmelidir.

Kolonlar:

Bekleyen
Hazırlanıyor
Hazır

Sipariş kartı:

* Masa
* Sipariş No
* Ürünler
* Notlar

Hazır butonu bulunmalıdır.

Hazır yapılan sipariş otomatik olarak Garson Paneline düşmelidir.

Realtime kullanılmalıdır.

---

## GARSON PANELİ

Garson kullanıcıları giriş yapabilir.

Hazır siparişleri görür.

Kart üzerinde:

* Masa
* Sipariş No
* Hazır Olma Saati
* Rezervasyon Saati

Butonlar:

* Servise Çıktı
* Teslim Edildi

Masa bazlı filtreleme yapılmalıdır.

Realtime kullanılmalıdır.

---

## KASA VE RAPORLAR

Günlük

Haftalık

Aylık

Raporlar:

* Toplam Satış
* Toplam Sipariş
* Ortalama Sipariş Tutarı
* En Çok Satan Ürünler
* Yoğun Saatler

---

## AYARLAR

İşletme Bilgileri:

* Restoran Adı
* Logo
* Telefon
* Adres

Sipariş Ayarları:

* Sipariş Alımı Açık/Kapalı
* Paket Servis Açık/Kapalı
* Paket Servis Ücreti
* Minimum Sipariş Tutarı

Çalışma Saatleri:

* Açılış
* Kapanış

---

## SUPABASE TABLOLARI

profiles
businesses
business_users

categories
menu_items
menu_item_tags

option_groups
option_items
menu_item_option_groups

restaurant_tables

reservations

orders
order_items
order_item_options

delivery_addresses

payments

kitchen_queue

waiter_tasks

cash_reports

business_settings

activity_logs

qr_codes

notifications

---

## ROL YAPISI

admin

Tüm yetkiler

kitchen

Sadece mutfak ekranı

waiter

Sadece garson ekranı

---

## GENEL KURALLAR

Soft Delete kullanılmalıdır.

created_at
updated_at
deleted_at

alanları bulunmalıdır.

Tüm formlar Zod ile validate edilmelidir.

Server Components kullanılmalıdır.

Server Actions tercih edilmelidir.

Responsive tasarım zorunludur.

Mvp de Supabase Row Level Security kullanma, hızlı mvp çıkartacağız.

Kod temiz, modüler ve production-ready yazılmalıdır.
