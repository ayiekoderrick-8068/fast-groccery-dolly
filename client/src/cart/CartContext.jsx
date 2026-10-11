import { createContext, useContext, useEffect, useMemo, useState } from "react";

const CartContext = createContext(null);
const STORAGE_CART = "ffs_cart_v1";
const STORAGE_CAPTAIN = "ffs_captain_v1";

function loadCart() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_CART)) || {};
  } catch {
    return {};
  }
}

// Round to 2dp to dodge float noise from repeated 0.5 additions (0.1+0.2 etc).
function round(n) {
  return Math.round(n * 100) / 100;
}

export function CartProvider({ children }) {
  const [cart, setCart] = useState(loadCart);
  const [isDrawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CART, JSON.stringify(cart));
    } catch {
      /* storage unavailable (private mode etc.) - cart just won't persist */
    }
  }, [cart]);

  // Optional flat-fee "Captain Order" - a per-order flag, not a cart line.
  const [captainOrder, setCaptainOrder] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_CAPTAIN) === "1";
    } catch {
      return false;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CAPTAIN, captainOrder ? "1" : "0");
    } catch {
      /* storage unavailable */
    }
  }, [captainOrder]);

  const addToCart = (id, amount = 1, stock = Infinity) => {
    setCart((c) => {
      const next = round((c[id] || 0) + amount);
      if (next > stock) return c;
      return { ...c, [id]: next };
    });
  };
  const setQty = (id, qty) => {
    setCart((c) => (qty <= 0 ? removeKey(c, id) : { ...c, [id]: round(qty) }));
  };
  const removeFromCart = (id) => setCart((c) => removeKey(c, id));
  const clearCart = () => {
    setCart({});
    setCaptainOrder(false);
  };

  const count = useMemo(
    () => Object.values(cart).reduce((a, b) => a + (b > 0 && b < 1 ? 1 : Math.ceil(b)), 0),
    [cart]
  );

  const value = {
    cart, addToCart, setQty, removeFromCart, clearCart, count, captainOrder, setCaptainOrder,
    isDrawerOpen, openDrawer: () => setDrawerOpen(true), closeDrawer: () => setDrawerOpen(false),
  };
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
