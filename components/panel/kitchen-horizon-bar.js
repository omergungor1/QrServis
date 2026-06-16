"use client";

import { cn } from "@/lib/utils";

export function KitchenHorizonBar({ value, onChange, options }) {
  return (
    <div className="shrink-0 border-b border-gray-700 bg-gray-900 px-4 py-2">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm text-gray-400">Gösterim süresi:</span>
        <div className="flex flex-wrap gap-1.5">
          {options.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => onChange(opt.value)}
              className={cn(
                "rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
                value === opt.value
                  ? "bg-green-600 text-white"
                  : "bg-gray-800 text-gray-300 hover:bg-gray-700"
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>
      <p className="mt-1 text-xs text-gray-500">
        Seçilen süre içinde hazırlanacak bekleyen siparişler listelenir. Hazırlanan siparişler her zaman görünür.
      </p>
    </div>
  );
}
