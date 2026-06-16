"use client";

import { useEffect } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export function Toast({ message, variant = "error", onClose }) {
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(onClose, 4500);
    return () => clearTimeout(timer);
  }, [message, onClose]);

  if (!message) return null;

  return (
    <div
      className="fixed left-0 right-0 top-0 z-[100] px-4 pt-4 animate-toast-slide-down"
      role="alert"
    >
      <div
        className={cn(
          "mx-auto flex max-w-lg items-start gap-3 rounded-2xl px-4 py-3 shadow-lg",
          variant === "success" && "bg-green-600 text-white",
          variant === "error" && "bg-red-600 text-white",
          variant !== "success" && variant !== "error" && "bg-pill-active text-white"
        )}
      >
        <p className="flex-1 text-sm font-medium leading-snug">{message}</p>
        <button
          type="button"
          onClick={onClose}
          className="shrink-0 rounded-full p-1 hover:bg-white/20"
          aria-label="Kapat"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
