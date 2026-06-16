"use client";

import { useState, useTransition } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
} from "@/lib/actions/menu";
import { formatPrice } from "@/lib/utils";

const TAG_OPTIONS = ["Organik", "Vegan", "Acılı", "Glutensiz", "Doğal"];

export function MenuManagement({ items, categories, businessId }) {
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [form, setForm] = useState({
    name: "",
    description: "",
    price: 0,
    categoryId: "",
    imageUrl: "",
    isActive: true,
    outOfStock: false,
    tags: [],
  });

  function resetForm() {
    setForm({
      name: "",
      description: "",
      price: 0,
      categoryId: categories[0]?.id || "",
      imageUrl: "",
      isActive: true,
      outOfStock: false,
      tags: [],
    });
    setEditing(null);
    setShowForm(false);
  }

  function startEdit(item) {
    setForm({
      name: item.name,
      description: item.description || "",
      price: item.price / 100,
      categoryId: item.category_id,
      imageUrl: item.image_url || "",
      isActive: item.is_active,
      outOfStock: item.out_of_stock,
      tags: item.menu_item_tags?.map((t) => t.tag) || [],
    });
    setEditing(item.id);
    setShowForm(true);
  }

  function handleSubmit(e) {
    e.preventDefault();
    startTransition(async () => {
      if (editing) {
        await updateMenuItem(editing, form);
      } else {
        await createMenuItem(businessId, form);
      }
      resetForm();
      window.location.reload();
    });
  }

  function handleDelete(id) {
    if (!confirm("Bu ürünü silmek istediğinize emin misiniz?")) return;
    startTransition(async () => {
      await deleteMenuItem(id);
      window.location.reload();
    });
  }

  function toggleTag(tag) {
    setForm((prev) => ({
      ...prev,
      tags: prev.tags.includes(tag)
        ? prev.tags.filter((t) => t !== tag)
        : [...prev.tags, tag],
    }));
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Menü Yönetimi</h1>
        <Button onClick={() => { resetForm(); setShowForm(true); }}>
          <Plus className="h-4 w-4" /> Yeni Ürün
        </Button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-6 rounded-xl border bg-white p-4 space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label>Ad</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required className="mt-1" />
            </div>
            <div>
              <Label>Fiyat (TL)</Label>
              <Input type="number" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: parseFloat(e.target.value) })} required className="mt-1" />
            </div>
          </div>
          <div>
            <Label>Açıklama</Label>
            <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="mt-1" />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label>Kategori</Label>
              <Select
                value={form.categoryId}
                onChange={(v) => setForm({ ...form, categoryId: v })}
                options={categories.map((c) => ({ value: c.id, label: c.name }))}
                className="mt-1"
              />
            </div>
            <div>
              <Label>Görsel URL</Label>
              <Input value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} className="mt-1" />
            </div>
          </div>
          <div>
            <Label>Etiketler</Label>
            <div className="mt-1 flex flex-wrap gap-2">
              {TAG_OPTIONS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleTag(tag)}
                  className={`rounded-full px-3 py-1 text-xs font-medium ${
                    form.tags.includes(tag) ? "bg-orange-500 text-white" : "bg-gray-100"
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
          <div className="flex gap-4">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />
              Aktif
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={form.outOfStock} onChange={(e) => setForm({ ...form, outOfStock: e.target.checked })} />
              Stokta Yok
            </label>
          </div>
          <div className="flex gap-2">
            <Button type="submit" disabled={isPending}>{editing ? "Güncelle" : "Ekle"}</Button>
            <Button type="button" variant="outline" onClick={resetForm}>İptal</Button>
          </div>
        </form>
      )}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <div key={item.id} className="rounded-xl border bg-white p-4">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-semibold">{item.name}</h3>
                <p className="text-sm text-gray-500">{item.categories?.name}</p>
              </div>
              <div className="flex gap-1">
                <button onClick={() => startEdit(item)} className="rounded p-1 hover:bg-gray-100">
                  <Pencil className="h-4 w-4" />
                </button>
                <button onClick={() => handleDelete(item.id)} className="rounded p-1 hover:bg-red-50 text-red-500">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
            <p className="mt-1 font-bold text-orange-600">{formatPrice(item.price)}</p>
            <div className="mt-2 flex flex-wrap gap-1">
              {!item.is_active && <Badge variant="warning">Pasif</Badge>}
              {item.out_of_stock && <Badge variant="destructive">Stokta Yok</Badge>}
              {item.menu_item_tags?.map((t) => (
                <Badge key={t.tag}>{t.tag}</Badge>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
