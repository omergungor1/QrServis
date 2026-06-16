"use client";

import { useState, useTransition } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { createCategory, deleteCategory } from "@/lib/actions/menu";

export function CategoryManagement({ categories, businessId }) {
  const [name, setName] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleAdd(e) {
    e.preventDefault();
    startTransition(async () => {
      await createCategory(businessId, { name, sortOrder: categories.length });
      setName("");
      window.location.reload();
    });
  }

  function handleDelete(id) {
    if (!confirm("Bu kategoriyi silmek istediğinize emin misiniz?")) return;
    startTransition(async () => {
      await deleteCategory(id);
      window.location.reload();
    });
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Kategori Yönetimi</h1>

      <form onSubmit={handleAdd} className="mb-6 flex gap-2">
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Kategori adı"
          required
          className="max-w-xs"
        />
        <Button type="submit" disabled={isPending}>
          <Plus className="h-4 w-4" /> Ekle
        </Button>
      </form>

      <div className="space-y-2">
        {categories.map((cat) => (
          <div key={cat.id} className="flex items-center justify-between rounded-lg border bg-white p-3">
            <span className="font-medium">{cat.name}</span>
            <button onClick={() => handleDelete(cat.id)} className="text-red-500 hover:text-red-700">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
