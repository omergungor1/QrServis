"use client";

import { useState } from "react";
import { Plus, Minus } from "lucide-react";
import { MenuImage } from "@/components/menu/menu-image";
import { Sheet } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { useCart } from "@/components/providers/cart-provider";
import { formatPrice } from "@/lib/utils";
import { TAG_COLORS } from "@/lib/constants";

export function ProductCard({ item, index, onSelect, priority }) {
  const tags = item.menu_item_tags?.map((t) => t.tag) || [];

  return (
    <button
      type="button"
      className="flex w-full cursor-pointer gap-4 border-b border-border py-5 text-left transition-colors hover:bg-white/40"
      onClick={() => onSelect(item)}
    >
      <div className="flex min-w-0 flex-1 flex-col justify-between">
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wide text-foreground">
            {index != null ? `#${index} ` : ""}{item.name}
          </h3>
          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted">
            {item.description}
          </p>
          {tags.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className={`rounded-full px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide ${TAG_COLORS[tag] || "bg-border text-muted"}`}
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
        <p className="mt-3 text-base font-semibold text-accent">
          {formatPrice(item.price)}
        </p>
      </div>

      <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-header shadow-sm">
        {item.image_url ? (
          <MenuImage
            src={item.image_url}
            alt={item.name}
            fill
            className="object-cover"
            sizes="96px"
            priority={priority}
          />
        ) : (
          <div className="flex h-full items-center justify-center text-2xl">🍽️</div>
        )}
      </div>
    </button>
  );
}

export function ProductDetailSheet({ item, open, onClose }) {
  const { addItem } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState("");
  const [selectedOptions, setSelectedOptions] = useState({});

  if (!item) return null;

  const optionGroups =
    item.menu_item_option_groups?.map((g) => g.option_groups).filter(Boolean) || [];

  const optionsTotal = Object.values(selectedOptions).flat().reduce(
    (sum, opt) => sum + (opt.price_modifier || 0),
    0
  );
  const unitPrice = item.price + optionsTotal;
  const totalPrice = unitPrice;

  function toggleOption(group, option) {
    setSelectedOptions((prev) => {
      const current = prev[group.id] || [];
      const isSelected = current.some((o) => o.id === option.id);

      if (group.max_selections === 1) {
        return { ...prev, [group.id]: isSelected ? [] : [option] };
      }

      if (isSelected) {
        return {
          ...prev,
          [group.id]: current.filter((o) => o.id !== option.id),
        };
      }

      if (current.length >= group.max_selections) return prev;
      return { ...prev, [group.id]: [...current, option] };
    });
  }

  function handleAdd() {
    const options = Object.values(selectedOptions).flat().map((o) => ({
      name: o.name,
      priceModifier: o.price_modifier || 0,
    }));

    addItem({
      menuItemId: item.id,
      name: item.name,
      imageUrl: item.image_url,
      unitPrice,
      totalPrice,
      quantity,
      options,
      notes,
    });

    onClose();
    setQuantity(1);
    setNotes("");
    setSelectedOptions({});
  }

  const canAdd = optionGroups.every((group) => {
    if (!group.is_required) return true;
    return (selectedOptions[group.id] || []).length > 0;
  });

  return (
    <Sheet open={open} onClose={onClose} title="">
      <div className="relative -mx-4 -mt-4 mb-5 h-56 overflow-hidden rounded-t-2xl bg-header">
        {item.image_url ? (
          <MenuImage src={item.image_url} alt={item.name} fill className="object-cover" sizes="100vw" priority />
        ) : (
          <div className="flex h-full items-center justify-center text-5xl">🍽️</div>
        )}
      </div>

      <h2 className="text-lg font-bold uppercase tracking-wide">{item.name}</h2>
      <p className="mt-2 text-sm leading-relaxed text-muted">{item.description}</p>
      <p className="mt-3 text-xl font-semibold text-accent">{formatPrice(item.price)}</p>

      {optionGroups.map((group) => (
        <div key={group.id} className="mt-5">
          <h4 className="text-sm font-bold uppercase tracking-wide">
            {group.name}
            {group.is_required && <span className="text-red-500"> *</span>}
          </h4>
          <div className="mt-2 flex flex-col gap-2">
            {group.option_items
              ?.sort((a, b) => a.sort_order - b.sort_order)
              .map((option) => {
                const isSelected = (selectedOptions[group.id] || []).some(
                  (o) => o.id === option.id
                );
                return (
                  <button
                    key={option.id}
                    onClick={() => toggleOption(group, option)}
                    className={`flex items-center justify-between rounded-full border px-4 py-3 text-left text-sm transition-colors ${isSelected
                        ? "border-pill-active bg-pill-active text-white"
                        : "border-border bg-surface hover:border-header-dark"
                      }`}
                  >
                    <span>{option.name}</span>
                    {option.price_modifier > 0 && (
                      <span className={isSelected ? "text-white/80" : "text-muted"}>
                        +{formatPrice(option.price_modifier)}
                      </span>
                    )}
                  </button>
                );
              })}
          </div>
        </div>
      ))}

      <div className="mt-5">
        <label className="text-sm font-medium text-muted">Özel Not</label>
        <Textarea
          placeholder="Sipariş notunuz..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="mt-1 border-border bg-surface"
        />
      </div>

      <div className="mt-6 flex items-center gap-3">
        <div className="flex items-center gap-3 rounded-full border border-border bg-surface px-2 py-1">
          <button
            onClick={() => setQuantity(Math.max(1, quantity - 1))}
            className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-background"
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="w-6 text-center text-lg font-semibold">{quantity}</span>
          <button
            onClick={() => setQuantity(quantity + 1)}
            className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-background"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
        <Button
          size="lg"
          className="flex-1 rounded-full"
          onClick={handleAdd}
          disabled={!canAdd}
        >
          Ekle · {formatPrice(totalPrice * quantity)}
        </Button>
      </div>
    </Sheet>
  );
}
