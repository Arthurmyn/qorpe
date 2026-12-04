"use client";

import { useEffect } from "react";
import { clearCart } from "@/lib/client/cart";

/** Mounted on the confirmation page: the order is saved, so the browser cart is emptied. */
export function ClearCart() {
  useEffect(() => {
    clearCart();
  }, []);
  return null;
}
