"use client";

import { createContext, useContext, useEffect, useState, useCallback } from "react";

const CartContext = createContext(null);

const CART_KEY = "qrservis_cart";
const CUSTOMER_KEY = "qrservis_customer";

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [orderType, setOrderType] = useState("dine_in");
  const [tableId, setTableId] = useState("");
  const [scheduledTime, setScheduledTime] = useState(null);
  const [deliveryAddress, setDeliveryAddress] = useState(null);
  const [customer, setCustomer] = useState({ name: "", phone: "" });
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem(CART_KEY);
      const savedCustomer = localStorage.getItem(CUSTOMER_KEY);
      if (savedCart) setItems(JSON.parse(savedCart));
      if (savedCustomer) setCustomer(JSON.parse(savedCustomer));
    } catch {}
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) {
      localStorage.setItem(CART_KEY, JSON.stringify(items));
    }
  }, [items, hydrated]);

  const saveCustomer = useCallback((data) => {
    setCustomer(data);
    localStorage.setItem(CUSTOMER_KEY, JSON.stringify(data));
  }, []);

  const addItem = useCallback((item) => {
    setItems((prev) => {
      const key = `${item.menuItemId}-${JSON.stringify(item.options)}`;
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) =>
          i.key === key ? { ...i, quantity: i.quantity + item.quantity } : i
        );
      }
      return [...prev, { ...item, key }];
    });
  }, []);

  const removeItem = useCallback((key) => {
    setItems((prev) => prev.filter((i) => i.key !== key));
  }, []);

  const updateQuantity = useCallback((key, quantity) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((i) => i.key !== key));
    } else {
      setItems((prev) =>
        prev.map((i) => (i.key === key ? { ...i, quantity } : i))
      );
    }
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    localStorage.removeItem(CART_KEY);
  }, []);

  const subtotal = items.reduce((sum, i) => sum + i.totalPrice * i.quantity, 0);
  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        subtotal,
        itemCount,
        orderType,
        setOrderType,
        tableId,
        setTableId,
        scheduledTime,
        setScheduledTime,
        deliveryAddress,
        setDeliveryAddress,
        customer,
        saveCustomer,
        hydrated,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
