"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ShoppingBag,
  Calendar,
  UtensilsCrossed,
  FolderOpen,
  Table2,
  QrCode,
  ChefHat,
  ConciergeBell,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X,
  ListTree,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { logoutAction } from "@/lib/actions/auth";
import { MenuImage } from "@/components/menu/menu-image";

const SIDEBAR_STORAGE_KEY = "qrservis_panel_sidebar_expanded";

const navItems = [
  { href: "/panel", label: "Dashboard", icon: LayoutDashboard },
  { href: "/panel/siparisler", label: "Siparişler", icon: ShoppingBag },
  { href: "/panel/rezervasyonlar", label: "Rezervasyonlar", icon: Calendar },
  { href: "/panel/menu", label: "Menü Yönetimi", icon: UtensilsCrossed },
  { href: "/panel/opsiyonlar", label: "Opsiyon Yönetimi", icon: ListTree },
  { href: "/panel/kategoriler", label: "Kategori Yönetimi", icon: FolderOpen },
  { href: "/panel/masalar", label: "Masa Yönetimi", icon: Table2 },
  { href: "/panel/qr", label: "QR Yönetimi", icon: QrCode },
  { href: "/panel/mutfak", label: "Mutfak Ekranı", icon: ChefHat },
  { href: "/panel/garson", label: "Garson Ekranı", icon: ConciergeBell },
  { href: "/panel/raporlar", label: "Kasa Raporları", icon: BarChart3 },
  { href: "/panel/ayarlar", label: "Ayarlar", icon: Settings },
];

export function PanelSidebar({ businessName, businessLogoUrl, role }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(true);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(SIDEBAR_STORAGE_KEY);
      if (saved !== null) setIsExpanded(saved === "true");
    } catch {}
    setHydrated(true);
  }, []);

  function toggleSidebar() {
    const next = !isExpanded;
    setIsExpanded(next);
    try {
      localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
    } catch {}
  }

  const filteredNav =
    role === "kitchen"
      ? navItems.filter((i) => i.href === "/panel/mutfak")
      : role === "waiter"
        ? navItems.filter((i) => i.href === "/panel/garson")
        : navItems;

  async function handleLogout() {
    await logoutAction();
    window.location.href = "/panel/login";
  }

  const collapsed = hydrated && !isExpanded;

  function renderSidebarContent({ mobile = false } = {}) {
    const showFull = mobile || isExpanded;

    return (
      <div className="flex h-full flex-col">
        <div
          className={cn(
            "border-b p-3",
            collapsed && !mobile && "px-2"
          )}
        >
          <div
            className={cn(
              "flex items-center",
              showFull ? "gap-3" : "justify-center group-hover:justify-start group-hover:gap-3"
            )}
          >
            {businessLogoUrl ? (
              <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-border bg-background">
                <MenuImage
                  src={businessLogoUrl}
                  alt={businessName || "İşletme logosu"}
                  fill
                  className="object-cover"
                  sizes="40px"
                />
              </div>
            ) : (
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-orange-500 text-sm font-bold text-white">
                QR
              </div>
            )}
            <div
              className={cn(
                "min-w-0 flex-1 overflow-hidden transition-all duration-200",
                showFull
                  ? "opacity-100"
                  : "w-0 opacity-0 group-hover:w-auto group-hover:opacity-100"
              )}
            >
              <h2 className="truncate font-bold text-orange-600">QRServis</h2>
              <p className="truncate text-sm text-gray-500">{businessName || "Panel"}</p>
            </div>
            {!mobile && (
              <button
                type="button"
                onClick={toggleSidebar}
                className={cn(
                  "shrink-0 rounded-lg p-1.5 text-gray-500 transition-all hover:bg-gray-100 hover:text-gray-800",
                  showFull
                    ? "opacity-100"
                    : "w-0 overflow-hidden opacity-0 group-hover:w-auto group-hover:opacity-100"
                )}
                title={isExpanded ? "Daralt" : "Genişlet"}
                aria-label={isExpanded ? "Kenar çubuğunu daralt" : "Kenar çubuğunu genişlet"}
              >
                {isExpanded ? (
                  <PanelLeftClose className="h-4 w-4" />
                ) : (
                  <PanelLeftOpen className="h-4 w-4" />
                )}
              </button>
            )}
          </div>
          {collapsed && !mobile && (
            <button
              type="button"
              onClick={toggleSidebar}
              className="mt-2 flex w-full items-center justify-center rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 group-hover:hidden"
              title="Genişlet"
              aria-label="Kenar çubuğunu genişlet"
            >
              <PanelLeftOpen className="h-4 w-4" />
            </button>
          )}
        </div>

        <nav className="flex-1 space-y-1 overflow-x-hidden overflow-y-auto p-2">
          {filteredNav.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                title={collapsed && !mobile ? item.label : undefined}
                className={cn(
                  "flex items-center rounded-lg py-2.5 text-sm font-medium transition-colors",
                  showFull
                    ? "gap-3 px-3"
                    : "justify-center px-0 group-hover:justify-start group-hover:gap-3 group-hover:px-3",
                  active
                    ? "bg-orange-50 text-orange-700"
                    : "text-gray-600 hover:bg-gray-100"
                )}
              >
                <Icon className="h-5 w-5 shrink-0" />
                <span
                  className={cn(
                    "truncate whitespace-nowrap transition-all duration-200",
                    showFull
                      ? "opacity-100"
                      : "w-0 overflow-hidden opacity-0 group-hover:w-auto group-hover:opacity-100"
                  )}
                >
                  {item.label}
                </span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t p-2">
          <button
            type="button"
            onClick={handleLogout}
            title={collapsed && !mobile ? "Çıkış Yap" : undefined}
            className={cn(
              "flex w-full items-center rounded-lg py-2.5 text-sm text-gray-600 hover:bg-gray-100",
              showFull
                ? "gap-3 px-3"
                : "justify-center px-0 group-hover:justify-start group-hover:gap-3 group-hover:px-3"
            )}
          >
            <LogOut className="h-5 w-5 shrink-0" />
            <span
              className={cn(
                "whitespace-nowrap transition-all duration-200",
                showFull
                  ? "opacity-100"
                  : "w-0 overflow-hidden opacity-0 group-hover:w-auto group-hover:opacity-100"
              )}
            >
              Çıkış Yap
            </span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <button
        onClick={() => setMobileOpen(true)}
        className="fixed left-4 top-4 z-40 rounded-lg border bg-white p-2 shadow-sm lg:hidden"
        aria-label="Menüyü aç"
      >
        <Menu className="h-5 w-5" />
      </button>

      <aside
        className={cn(
          "group hidden h-screen shrink-0 border-r bg-white transition-[width] duration-300 ease-in-out lg:sticky lg:top-0 lg:block",
          hydrated && isExpanded && "w-64",
          collapsed && "w-[4.5rem] hover:z-50 hover:w-64 hover:shadow-xl",
          !hydrated && "w-64"
        )}
      >
        {renderSidebarContent()}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setMobileOpen(false)} />
          <aside className="absolute left-0 top-0 h-full w-72 bg-white shadow-xl">
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-3 z-10 rounded-lg p-2 hover:bg-gray-100"
              aria-label="Menüyü kapat"
            >
              <X className="h-5 w-5" />
            </button>
            {renderSidebarContent({ mobile: true })}
          </aside>
        </div>
      )}
    </>
  );
}
