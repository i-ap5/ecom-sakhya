"use client";
import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import type { HttpTypes } from "@medusajs/types";
import {
  getOrCreateCart,
  clearStoredCartId,
  addLineItem,
  updateLineItemQuantity,
  removeLineItem,
  addPromotionCode,
  removePromotionCode,
} from "@/lib/medusa/cart";

interface CartContextType {
  cart: HttpTypes.StoreCart | null;
  cartItems: HttpTypes.StoreCartLineItem[];
  isCartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addToCart: (variantId: string, quantity?: number) => Promise<boolean>;
  updateQuantity: (lineItemId: string, quantity: number) => Promise<void>;
  removeFromCart: (lineItemId: string) => Promise<void>;
  applyPromoCode: (code: string) => Promise<boolean>;
  removePromoCode: (code: string) => Promise<void>;
  cartCount: number;
  cartTotal: number;
  currencyCode: string;
  loading: boolean;
  setCart: (cart: HttpTypes.StoreCart) => void;
  notice: string | null;
  dismissNotice: () => void;
  clearCart: () => void;
}

// Medusa rejects stock-limited variants with an inventory error; show shoppers
// something they can act on instead of the raw API message.
function friendlyCartError(error: unknown): string {
  const message = error instanceof Error ? error.message : "";
  if (/inventory|stock|quantity/i.test(message)) {
    return "Sorry, there isn't enough stock for that. Try another size or a smaller quantity.";
  }
  return "Something went wrong updating your bag. Please try again.";
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<HttpTypes.StoreCart | null>(null);
  const [isCartOpen, setCartOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const dismissNotice = useCallback(() => setNotice(null), []);

  useEffect(() => {
    getOrCreateCart()
      .then(setCart)
      .catch((error) => console.error("Failed to load cart", error));
  }, []);

  const addToCart = useCallback(
    async (variantId: string, quantity: number = 1) => {
      setLoading(true);
      try {
        const activeCart = cart ?? (await getOrCreateCart());
        const updated = await addLineItem(activeCart.id, variantId, quantity);
        setCart(updated);
        setCartOpen(true);
        return true;
      } catch (error) {
        setNotice(friendlyCartError(error));
        return false;
      } finally {
        setLoading(false);
      }
    },
    [cart]
  );

  const updateQuantity = useCallback(
    async (lineItemId: string, quantity: number) => {
      if (!cart) return;
      setLoading(true);
      try {
        if (quantity <= 0) {
          await removeLineItem(cart.id, lineItemId);
          setCart({ ...cart, items: cart.items?.filter((i) => i.id !== lineItemId) });
          return;
        }
        const updated = await updateLineItemQuantity(cart.id, lineItemId, quantity);
        setCart(updated);
      } catch (error) {
        setNotice(friendlyCartError(error));
      } finally {
        setLoading(false);
      }
    },
    [cart]
  );

  const removeFromCart = useCallback(
    async (lineItemId: string) => {
      if (!cart) return;
      setLoading(true);
      try {
        await removeLineItem(cart.id, lineItemId);
        setCart({ ...cart, items: cart.items?.filter((i) => i.id !== lineItemId) });
      } catch (error) {
        setNotice(friendlyCartError(error));
      } finally {
        setLoading(false);
      }
    },
    [cart]
  );

  const applyPromoCode = useCallback(
    async (code: string) => {
      if (!cart) return false;
      setLoading(true);
      try {
        const updated = await addPromotionCode(cart.id, code);
        setCart(updated);
        return (updated.promotions ?? []).some(
          (p) => p.code?.toLowerCase() === code.toLowerCase()
        );
      } catch {
        return false;
      } finally {
        setLoading(false);
      }
    },
    [cart]
  );

  const removePromoCode = useCallback(
    async (code: string) => {
      if (!cart) return;
      setLoading(true);
      try {
        const updated = await removePromotionCode(cart.id, code);
        setCart(updated);
      } finally {
        setLoading(false);
      }
    },
    [cart]
  );

  // Called once an order is placed. Dropping the stored id alone leaves the
  // completed cart in state — the provider sits above the route, so it never
  // remounts on navigation and the bag keeps showing sold items until a reload.
  const clearCart = useCallback(() => {
    clearStoredCartId();
    setCart(null);
    setCartOpen(false);
  }, []);

  const cartItems = cart?.items ?? [];
  const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0);
  const cartTotal = cart?.total ?? 0;
  const currencyCode = cart?.currency_code ?? "inr";

  return (
    <CartContext.Provider
      value={{
        cart,
        cartItems,
        isCartOpen,
        setCartOpen,
        addToCart,
        updateQuantity,
        removeFromCart,
        applyPromoCode,
        removePromoCode,
        cartCount,
        cartTotal,
        currencyCode,
        loading,
        setCart,
        notice,
        dismissNotice,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
