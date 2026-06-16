"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { useCart } from "@/components/providers/cart-provider";

export function TableQrHandler() {
  const searchParams = useSearchParams();
  const { setTableId, setOrderType } = useCart();

  useEffect(() => {
    const table = searchParams.get("table");
    if (table) {
      setTableId(table);
      setOrderType("dine_in");
    }
  }, [searchParams, setTableId, setOrderType]);

  return null;
}
