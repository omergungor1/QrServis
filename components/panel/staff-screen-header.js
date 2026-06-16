"use client";

import { RefreshCw, Maximize2, Minimize2, Check } from "lucide-react";
import { cn } from "@/lib/utils";

export function StaffScreenHeader({
  title,
  onRefresh,
  refreshing,
  refreshSuccess,
  isMaximized,
  onToggleMaximize,
  dark = false,
}) {
  return (
    <header
      className={cn(
        "flex shrink-0 items-center justify-between border-b px-4 py-3",
        dark ? "border-gray-700 bg-gray-900" : "border-border bg-surface"
      )}
    >
      <h1 className={cn("text-xl font-bold", dark ? "text-white" : "text-foreground")}>
        {title}
      </h1>
      <div className="flex items-center gap-2">
        {refreshSuccess && (
          <span
            className="flex items-center gap-1.5 rounded-full bg-green-500/15 px-2.5 py-1 text-xs font-medium text-green-500 animate-in fade-in duration-200"
            role="status"
          >
            <Check className="h-3.5 w-3.5" />
            Yenilendi
          </span>
        )}
        <button
          type="button"
          onClick={onRefresh}
          disabled={refreshing}
          title="Yenile"
          aria-label="Verileri yenile"
          className={cn(
            "rounded-lg p-2 transition-colors disabled:opacity-50",
            dark ? "hover:bg-gray-800 text-gray-200" : "hover:bg-background text-foreground"
          )}
        >
          <RefreshCw className={cn("h-5 w-5", refreshing && "animate-spin")} />
        </button>
        <button
          type="button"
          onClick={onToggleMaximize}
          title={isMaximized ? "Küçült" : "Tam ekran"}
          aria-label={isMaximized ? "Tam ekrandan çık" : "Tam ekran yap"}
          className={cn(
            "rounded-lg p-2 transition-colors",
            dark ? "hover:bg-gray-800 text-gray-200" : "hover:bg-background text-foreground"
          )}
        >
          {isMaximized ? (
            <Minimize2 className="h-5 w-5" />
          ) : (
            <Maximize2 className="h-5 w-5" />
          )}
        </button>
      </div>
    </header>
  );
}
