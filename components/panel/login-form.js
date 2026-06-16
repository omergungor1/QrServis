"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { loginAction } from "@/lib/actions/auth";

export function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData(e.target);
    const result = await loginAction(formData);

    if (result.error) {
      setError(result.error);
      setLoading(false);
      return;
    }

    if (result.role === "kitchen") router.push("/mutfak");
    else if (result.role === "waiter") router.push("/garson");
    else router.push("/panel");
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-sm">
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="relative h-28 w-28 overflow-hidden rounded-2xl">
            <Image
              src="/logo.png"
              alt="QRServis"
              fill
              className="object-contain"
              priority
            />
          </div>
          <h1 className="mt-4 text-2xl font-bold tracking-wide text-foreground">
            QRServis
          </h1>
          <p className="mt-1 text-sm font-medium text-muted">İşletme Paneli Girişi</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label>E-posta</Label>
            <Input name="email" type="email" required className="mt-1" />
          </div>
          <div>
            <Label>Şifre</Label>
            <Input name="password" type="password" required className="mt-1" />
          </div>
          {error && <p className="text-sm text-red-500">{error}</p>}
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Giriş yapılıyor..." : "Giriş Yap"}
          </Button>
        </form>

        <p className="mt-4 text-center text-xs text-gray-400">
          Kayıt olma seçeneği bulunmamaktadır. Hesabınız yönetici tarafından oluşturulur.
        </p>
      </div>
    </div>
  );
}
