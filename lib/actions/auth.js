"use server";

import { createClient } from "@/lib/supabase/server";
import { DEFAULT_BUSINESS_ID } from "@/lib/constants";
import { revalidatePath } from "next/cache";

export async function loginAction(formData) {
  const supabase = await createClient();
  const email = formData.get("email");
  const password = formData.get("password");

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) return { error: error.message };

  const { data: businessUser } = await supabase
    .from("business_users")
    .select("role, business_id")
    .eq("profile_id", data.user.id)
    .is("deleted_at", null)
    .single();

  return {
    user: data.user,
    role: businessUser?.role || "admin",
    businessId: businessUser?.business_id,
  };
}

export async function logoutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/panel");
}

export async function getCurrentUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: businessUser } = await supabase
    .from("business_users")
    .select("role, business_id, businesses(name, logo_url)")
    .eq("profile_id", user.id)
    .is("deleted_at", null)
    .single();

  return {
    ...user,
    role: businessUser?.role || "admin",
    businessId: businessUser?.business_id || DEFAULT_BUSINESS_ID,
    businessName: businessUser?.businesses?.name,
    businessLogoUrl: businessUser?.businesses?.logo_url,
  };
}
