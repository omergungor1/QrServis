"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { ShoppingBag, ArrowRight } from "lucide-react";
import { CustomerHeader } from "@/components/menu/customer-header";
import { ProductCard, ProductDetailSheet } from "@/components/menu/product-card";
import { useCart } from "@/components/providers/cart-provider";
import { formatPrice } from "@/lib/utils";

export function MenuPage({ business, categories, menuItems }) {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [selectedItem, setSelectedItem] = useState(null);
  const { itemCount, subtotal } = useCart();

  const filteredItems = useMemo(() => {
    return menuItems.filter((item) => {
      const matchSearch =
        !search ||
        item.name.toLowerCase().includes(search.toLowerCase()) ||
        item.description?.toLowerCase().includes(search.toLowerCase());
      const matchCategory =
        activeCategory === "all" || item.category_id === activeCategory;
      return matchSearch && matchCategory && !item.out_of_stock;
    });
  }, [menuItems, search, activeCategory]);

  const groupedItems = useMemo(() => {
    if (activeCategory !== "all") {
      return [{ id: activeCategory, name: "", items: filteredItems }];
    }
    return categories
      .map((cat) => ({
        ...cat,
        items: filteredItems.filter((i) => i.category_id === cat.id),
      }))
      .filter((g) => g.items.length > 0);
  }, [categories, filteredItems, activeCategory]);

  let itemIndex = 0;

  return (
    <div className="min-h-screen bg-background pb-28">
      <CustomerHeader
        business={business}
        search={search}
        onSearchChange={setSearch}
      />

      <div className="sticky top-[72px] z-30 border-b border-border/60 bg-background/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-3xl gap-3 overflow-x-auto px-4 py-3 scrollbar-hide">
          <button
            onClick={() => setActiveCategory("all")}
            className={`whitespace-nowrap rounded-full px-5 py-2 text-xs font-bold uppercase tracking-wider transition-colors ${activeCategory === "all"
                ? "bg-pill-active text-white"
                : "text-foreground hover:text-accent"
              }`}
          >
            Tümü
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`whitespace-nowrap rounded-full px-5 py-2 text-xs font-bold uppercase tracking-wider transition-colors ${activeCategory === cat.id
                  ? "bg-pill-active text-white"
                  : "text-foreground hover:text-accent"
                }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      <main className="mx-auto max-w-3xl px-4">
        {groupedItems.length === 0 ? (
          <div className="py-16 text-center text-muted">
            <p className="text-lg">Ürün bulunamadı</p>
            <p className="mt-1 text-sm">Farklı bir arama deneyin</p>
          </div>
        ) : (
          groupedItems.map((group) => (
            <section key={group.id} className="mb-2">
              {activeCategory === "all" && (
                <h2 className="border-b border-border py-4 text-xs font-bold uppercase tracking-widest text-muted">
                  {group.name}
                </h2>
              )}
              <div>
                {group.items.map((item) => {
                  itemIndex += 1;
                  return (
                    <ProductCard
                      key={item.id}
                      item={item}
                      index={itemIndex}
                      priority={itemIndex <= 2}
                      onSelect={setSelectedItem}
                    />
                  );
                })}
              </div>
            </section>
          ))
        )}

        {/* Sayfa ortası / alt kısım - Sepete Git */}
        {itemCount > 0 && (
          <div className="flex flex-col items-center py-10">
            <p className="mb-1 text-sm text-muted">
              Sepetinizde {itemCount} ürün var
            </p>
            <p className="mb-5 text-2xl font-semibold text-accent">
              {formatPrice(subtotal)}
            </p>
            <Link
              href="/sepet"
              className="inline-flex items-center gap-3 rounded-full bg-pill-active px-10 py-4 text-sm font-bold uppercase tracking-wider text-white shadow-lg transition-transform hover:scale-[1.02] active:scale-[0.98]"
            >
              <ShoppingBag className="h-5 w-5" />
              Sepete Git
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}
      </main>

      {/* Sabit alt bar */}
      {itemCount > 0 && (
        <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-border bg-surface/95 px-4 py-3 backdrop-blur-sm">
          <div className="mx-auto flex max-w-3xl items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-muted">
                Sepet · {itemCount} ürün
              </p>
              <p className="text-lg font-bold text-foreground">
                {formatPrice(subtotal)}
              </p>
            </div>
            <Link
              href="/sepet"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-pill-active px-6 py-3.5 text-sm font-bold uppercase tracking-wide text-white shadow-md transition-transform hover:scale-[1.02] active:scale-[0.98] sm:flex-none sm:px-10"
            >
              Sepete Git
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      )}

      <ProductDetailSheet
        item={selectedItem}
        open={!!selectedItem}
        onClose={() => setSelectedItem(null)}
      />
    </div>
  );
}
