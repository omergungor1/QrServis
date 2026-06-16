"use client";

import { useState, useTransition } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { createTable, updateTable, deleteTable } from "@/lib/actions/admin";
import { getTableLocationLabel } from "@/lib/utils";
import { TABLE_LOCATIONS } from "@/lib/constants";

export function TableManagement({ tables, businessId }) {
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [isPending, startTransition] = useTransition();
  const [form, setForm] = useState({
    name: "",
    description: "",
    capacity: 2,
    location: "ic_mekan",
  });

  function resetForm() {
    setForm({ name: "", description: "", capacity: 2, location: "ic_mekan" });
    setEditing(null);
    setShowForm(false);
  }

  function startEdit(table) {
    setForm({
      name: table.name,
      description: table.description || "",
      capacity: table.capacity,
      location: table.location,
    });
    setEditing(table.id);
    setShowForm(true);
  }

  function handleSubmit(e) {
    e.preventDefault();
    startTransition(async () => {
      if (editing) await updateTable(editing, form);
      else await createTable(businessId, form);
      resetForm();
      window.location.reload();
    });
  }

  function handleDelete(id) {
    if (!confirm("Bu masayı silmek istediğinize emin misiniz?")) return;
    startTransition(async () => {
      await deleteTable(id);
      window.location.reload();
    });
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Masa Yönetimi</h1>
        <Button onClick={() => { resetForm(); setShowForm(true); }}>
          <Plus className="h-4 w-4" /> Yeni Masa
        </Button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-6 rounded-xl border bg-white p-4 space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label>Masa Adı</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required className="mt-1" />
            </div>
            <div>
              <Label>Kapasite</Label>
              <Input type="number" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: parseInt(e.target.value) })} required className="mt-1" />
            </div>
          </div>
          <div>
            <Label>Açıklama</Label>
            <Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="mt-1" />
          </div>
          <div>
            <Label>Konum</Label>
            <Select
              value={form.location}
              onChange={(v) => setForm({ ...form, location: v })}
              options={TABLE_LOCATIONS}
              className="mt-1"
            />
          </div>
          <div className="flex gap-2">
            <Button type="submit" disabled={isPending}>{editing ? "Güncelle" : "Ekle"}</Button>
            <Button type="button" variant="outline" onClick={resetForm}>İptal</Button>
          </div>
        </form>
      )}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {tables.map((table) => (
          <div key={table.id} className="rounded-xl border bg-white p-4">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-semibold">{table.name}</h3>
                <p className="text-sm text-gray-500">{table.description}</p>
              </div>
              <div className="flex gap-1">
                <button onClick={() => startEdit(table)} className="rounded p-1 hover:bg-gray-100">
                  <Pencil className="h-4 w-4" />
                </button>
                <button onClick={() => handleDelete(table.id)} className="rounded p-1 text-red-500 hover:bg-red-50">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="mt-2 flex gap-2 text-sm text-gray-500">
              <span>{table.capacity} kişi</span>
              <span>·</span>
              <span>{getTableLocationLabel(table.location)}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
