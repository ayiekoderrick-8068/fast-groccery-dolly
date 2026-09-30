import { createContext, useContext, useEffect, useMemo, useState } from "react";

const CartContext = createContext(null);
const STORAGE_CART = "ffs_cart_v1";

function loadCart() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_CART)) || {};
  } catch {
    return {};
  }
}

export function CartProvider({ children }) {
  const [cart, setCart] = useState(loadCart);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CART, JSON.stringify(cart));
    } catch {
      /* storage unavailable (private mode etc.) - cart just won't persist */
    }
  }, [cart]);

  const addToCart = (id, qty = 1, stock = Infinity) => {
    setCart((c) => {
      const next = (c[id] || 0) + qty;
      if (next > stock) return c;
      return { ...c, [id]: next };
    });
  };
  const setQty = (id, qty) => {
    setCart((c) => (qty <= 0 ? removeKey(c, id) : { ...c, [id]: qty }));
  };
  const removeFromCart = (id) => setCart((c) => removeKey(c, id));
  const clearCart = () => setCart({});

  const count = useMemo(() => Object.values(cart).reduce((a, b) => a + b, 0), [cart]);

  const value = { cart, addToCart, setQty, removeFromCart, clearCart, count };
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

function removeKey(obj, key) {
  const { [key]: _, ...rest } = obj;
  return rest;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
