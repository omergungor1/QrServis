"use client";

import Link from "next/link";
import { useState } from "react";
import { Search, ShoppingBag, Menu, X } from "lucide-react";
import { useCart } from "@/components/providers/cart-provider";
import { Input } from "@/components/ui/input";

export function CustomerHeader({ business, search, onSearchChange }) {
  const { itemCount } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 bg-header">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-4">
          <button
            onClick={() => setMenuOpen(true)}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-pill-active text-white shadow-sm"
            aria-label="Menü"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="flex flex-1 flex-col items-center px-3">
            {business?.logo_url ? (
              <img
                src={business.logo_url}
                alt={business.name}
                className="h-10 max-w-[180px] object-contain"
              />
            ) : (
              <span className="text-center text-sm font-bold uppercase tracking-widest text-foreground">
                {business?.name || "QRServis"}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => setSearchOpen(!searchOpen)}
              className="flex h-10 w-10 items-center justify-center rounded-full text-foreground hover:bg-black/5"
              aria-label="Ara"
            >
              <Search className="h-5 w-5" />
            </button>
            <Link
              href="/sepet"
              className="relative flex h-10 w-10 items-center justify-center rounded-full text-foreground hover:bg-black/5"
              aria-label="Sepet"
            >
              <ShoppingBag className="h-5 w-5" />
              {itemCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-pill-active text-[10px] font-bold text-white">
                  {itemCount}
                </span>
              )}
            </Link>
          </div>
        </div>

        {searchOpen && (
          <div className="border-t border-black/5 px-4 pb-3">
            <Input
              placeholder="Ürün ara..."
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              className="border-border bg-surface"
              autoFocus
            />
          </div>
        )}
      </header>

      {menuOpen && (
        <div className="fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/40" onClick={() => setMenuOpen(false)} />
          <nav className="absolute left-0 top-0 h-full w-72 bg-surface p-4 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <span className="text-lg font-semibold">Menü</span>
              <button onClick={() => setMenuOpen(false)} className="rounded-full p-2 hover:bg-background">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex flex-col gap-1">
              <Link href="/" className="rounded-lg px-3 py-2.5 hover:bg-background" onClick={() => setMenuOpen(false)}>
                Ana Sayfa
              </Link>
              <Link href="/sepet" className="rounded-lg px-3 py-2.5 hover:bg-background" onClick={() => setMenuOpen(false)}>
                Sepetim
              </Link>
              <Link href="/siparislerim" className="rounded-lg px-3 py-2.5 hover:bg-background" onClick={() => setMenuOpen(false)}>
                Siparişlerim
              </Link>
              <Link href="/panel/login" className="rounded-lg px-3 py-2.5 hover:bg-background" onClick={() => setMenuOpen(false)}>
                İşletme Girişi
              </Link>
            </div>
          </nav>
        </div>
      )}
    </>
  );
}
