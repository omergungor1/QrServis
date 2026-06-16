"use client";

import { useEffect } from "react";
import { cn } from "@/lib/utils";
import { X } from "lucide-react";

export function Sheet({ open, onClose, children, title }) {
  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      <div
        className={cn(
          "absolute bottom-0 left-0 right-0 max-h-[92vh] overflow-y-auto rounded-t-3xl bg-surface shadow-xl",
          "animate-in slide-in-from-bottom duration-300"
        )}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-surface px-4 py-3">
          {title ? (
            <h2 className="text-lg font-bold uppercase tracking-wide">{title}</h2>
          ) : (
            <span />
          )}
          <button
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-border hover:bg-background"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="p-4 pb-8">{children}</div>
      </div>
    </div>
  );
}
