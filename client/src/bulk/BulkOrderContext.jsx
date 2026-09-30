import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { resolveItem } from "./bulkWhatsapp";
import { computeBulkTotals } from "./bulkPricing";

// The bulk-order builder is deliberately its own state, separate from the
// normal shop cart (CartContext) - adding 200 sacks of potatoes for a
// hotel shouldn't touch someone's weekend grocery cart, and vice versa.
const BulkOrderContext = createContext(null);
const STORAGE_KEY = "ffs_bulk_order_v1";

function loadItems() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

let nextId = 1;
function makeId() {
  return `bulk-${Date.now()}-${nextId++}`;
}

export function BulkOrderProvider({ children }) {
  const [items, setItems] = useState(loadItems);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch { /* storage unavailable - order just won't persist across reloads */ }
  }, [items]);

  // Same product + same unit already in the order? Returns it so the UI can
  // offer to merge instead of silently adding a duplicate row.
  function findDuplicate(draft) {
    return items.find((it) => {
      if (draft.productId && it.productId) return it.productId === draft.productId && it.unit === draft.unit;
      if (!draft.productId && !it.productId) return it.customName.trim().toLowerCase() === draft.customName.trim().toLowerCase() && it.unit === draft.unit;
      return false;
    }) || null;
  }

  function addItem(draft) {
    setItems((list) => [...list, { ...draft, id: draft.id || makeId() }]);
  }

  function mergeInto(existingId, extraQuantity) {
    setItems((list) => list.map((it) => (it.id === existingId ? { ...it, quantity: round(Number(it.quantity) + Number(extraQuantity)) } : it)));
  }

  function updateItem(id, patch) {
    setItems((list) => list.map((it) => (it.id === id ? { ...it, ...patch } : it)));
  }

  function removeItem(id) {
    setItems((list) => list.filter((it) => it.id !== id));
  }

  function addManyItems(drafts) {
    setItems((list) => [...list, ...drafts.map((d) => ({ ...d, id: d.id || makeId() }))]);
  }

  function clearOrder() {
    setItems([]);
  }

  const resolvedItems = useMemo(() => items.map(resolveItem), [items]);
  const totals = useMemo(() => computeBulkTotals(resolvedItems), [resolvedItems]);

  const value = {
    items: resolvedItems,
    rawItems: items,
    totals,
    addItem,
    addManyItems,
    updateItem,
    removeItem,
    clearOrder,
    findDuplicate,
    mergeInto,
  };

  return <BulkOrderContext.Provider value={value}>{children}</BulkOrderContext.Provider>;
}

function round(n) {
  return Math.round(n * 100) / 100;
}

export function useBulkOrder() {
  const ctx = useContext(BulkOrderContext);
  if (!ctx) throw new Error("useBulkOrder must be used within BulkOrderProvider");
  return ctx;
}
