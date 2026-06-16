"use server";

import { createClient } from "@/lib/supabase/server";
import { DEFAULT_BUSINESS_ID } from "@/lib/constants";
import { revalidatePath } from "next/cache";

export async function getMenuItemsAdmin(businessId = DEFAULT_BUSINESS_ID) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("menu_items")
    .select("*, categories(name), menu_item_tags(tag)")
    .eq("business_id", businessId)
    .is("deleted_at", null)
    .order("name");
  return data || [];
}

export async function createMenuItem(businessId, formData) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("menu_items")
    .insert({
      business_id: businessId,
      category_id: formData.categoryId,
      name: formData.name,
      description: formData.description,
      price: Math.round(formData.price * 100),
      image_url: formData.imageUrl || null,
      is_active: formData.isActive,
      out_of_stock: formData.outOfStock,
    })
    .select()
    .single();

  if (error) return { error: error.message };

  if (formData.tags?.length) {
    await supabase.from("menu_item_tags").insert(
      formData.tags.map((tag) => ({ menu_item_id: data.id, tag }))
    );
  }

  revalidatePath("/panel/menu");
  revalidatePath("/");
  return { data };
}

export async function updateMenuItem(id, formData) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("menu_items")
    .update({
      category_id: formData.categoryId,
      name: formData.name,
      description: formData.description,
      price: Math.round(formData.price * 100),
      image_url: formData.imageUrl || null,
      is_active: formData.isActive,
      out_of_stock: formData.outOfStock,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) return { error: error.message };

  await supabase.from("menu_item_tags").delete().eq("menu_item_id", id);
  if (formData.tags?.length) {
    await supabase.from("menu_item_tags").insert(
      formData.tags.map((tag) => ({ menu_item_id: id, tag }))
    );
  }

  revalidatePath("/panel/menu");
  revalidatePath("/");
  return { success: true };
}

export async function deleteMenuItem(id) {
  const supabase = await createClient();
  await supabase
    .from("menu_items")
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", id);
  revalidatePath("/panel/menu");
  revalidatePath("/");
}

export async function getCategoriesAdmin(businessId = DEFAULT_BUSINESS_ID) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("categories")
    .select("*")
    .eq("business_id", businessId)
    .is("deleted_at", null)
    .order("sort_order");
  return data || [];
}

export async function createCategory(businessId, formData) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("categories")
    .insert({
      business_id: businessId,
      name: formData.name,
      sort_order: formData.sortOrder,
    })
    .select()
    .single();

  if (error) return { error: error.message };
  revalidatePath("/panel/kategoriler");
  revalidatePath("/");
  return { data };
}

export async function updateCategory(id, formData) {
  const supabase = await createClient();
  await supabase
    .from("categories")
    .update({
      name: formData.name,
      sort_order: formData.sortOrder,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);
  revalidatePath("/panel/kategoriler");
  revalidatePath("/");
}

export async function deleteCategory(id) {
  const supabase = await createClient();
  await supabase
    .from("categories")
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", id);
  revalidatePath("/panel/kategoriler");
}

export async function getOptionGroups(businessId = DEFAULT_BUSINESS_ID) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("option_groups")
    .select("*, option_items(*)")
    .eq("business_id", businessId)
    .is("deleted_at", null)
    .order("name");
  return data || [];
}

export async function createOptionGroup(businessId, formData) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("option_groups")
    .insert({
      business_id: businessId,
      name: formData.name,
      is_required: formData.isRequired,
      max_selections: formData.maxSelections,
    })
    .select()
    .single();

  if (error) return { error: error.message };
  revalidatePath("/panel/menu");
  return { data };
}

export async function createOptionItem(groupId, formData) {
  const supabase = await createClient();
  await supabase.from("option_items").insert({
    option_group_id: groupId,
    name: formData.name,
    price_modifier: Math.round((formData.priceModifier || 0) * 100),
    sort_order: formData.sortOrder || 0,
  });
  revalidatePath("/panel/menu");
}

export async function linkOptionToMenuItem(menuItemId, optionGroupId) {
  const supabase = await createClient();
  await supabase.from("menu_item_option_groups").upsert({
    menu_item_id: menuItemId,
    option_group_id: optionGroupId,
  });
  revalidatePath("/panel/menu");
}
