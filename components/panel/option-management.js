"use client";

import { useState, useTransition } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { createOptionGroup, createOptionItem } from "@/lib/actions/menu";
import { formatPrice } from "@/lib/utils";

export function OptionManagement({ optionGroups, businessId }) {
  const [showGroupForm, setShowGroupForm] = useState(false);
  const [addingItemTo, setAddingItemTo] = useState(null);
  const [isPending, startTransition] = useTransition();
  const [groupForm, setGroupForm] = useState({ name: "", isRequired: false, maxSelections: 1 });
  const [itemForm, setItemForm] = useState({ name: "", priceModifier: 0 });

  function handleCreateGroup(e) {
    e.preventDefault();
    startTransition(async () => {
      await createOptionGroup(businessId, groupForm);
      setShowGroupForm(false);
      window.location.reload();
    });
  }

  function handleCreateItem(e) {
    e.preventDefault();
    startTransition(async () => {
      await createOptionItem(addingItemTo, itemForm);
      setAddingItemTo(null);
      window.location.reload();
    });
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Opsiyon Yönetimi</h1>
        <Button onClick={() => setShowGroupForm(true)}>
          <Plus className="h-4 w-4" /> Yeni Grup
        </Button>
      </div>

      {showGroupForm && (
        <form onSubmit={handleCreateGroup} className="mb-6 rounded-xl border bg-white p-4 space-y-3">
          <div>
            <Label>Grup Adı (ör: Boyut, Ekstralar)</Label>
            <Input value={groupForm.name} onChange={(e) => setGroupForm({ ...groupForm, name: e.target.value })} required className="mt-1" />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={groupForm.isRequired} onChange={(e) => setGroupForm({ ...groupForm, isRequired: e.target.checked })} />
            Zorunlu
          </label>
          <div className="flex gap-2">
            <Button type="submit" disabled={isPending}>Ekle</Button>
            <Button type="button" variant="outline" onClick={() => setShowGroupForm(false)}>İptal</Button>
          </div>
        </form>
      )}

      <div className="space-y-4">
        {optionGroups.map((group) => (
          <div key={group.id} className="rounded-xl border bg-white p-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">{group.name}</h3>
              <Button size="sm" variant="outline" onClick={() => setAddingItemTo(group.id)}>
                <Plus className="h-3 w-3" /> Opsiyon Ekle
              </Button>
            </div>
            <div className="mt-2 space-y-1">
              {group.option_items?.map((item) => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span>{item.name}</span>
                  <span className="text-gray-500">
                    {item.price_modifier > 0 ? `+${formatPrice(item.price_modifier)}` : "Ücretsiz"}
                  </span>
                </div>
              ))}
            </div>

            {addingItemTo === group.id && (
              <form onSubmit={handleCreateItem} className="mt-3 flex gap-2 border-t pt-3">
                <Input
                  placeholder="Opsiyon adı"
                  value={itemForm.name}
                  onChange={(e) => setItemForm({ ...itemForm, name: e.target.value })}
                  required
                />
                <Input
                  type="number"
                  step="0.01"
                  placeholder="Fiyat (TL)"
                  value={itemForm.priceModifier}
                  onChange={(e) => setItemForm({ ...itemForm, priceModifier: parseFloat(e.target.value) })}
                  className="w-28"
                />
                <Button type="submit" size="sm" disabled={isPending}>Ekle</Button>
              </form>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
