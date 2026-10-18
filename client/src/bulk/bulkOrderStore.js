import { createContext, useContext } from "react";

export const BulkOrderContext = createContext(null);

export function useBulkOrder() {
  const ctx = useContext(BulkOrderContext);
  if (!ctx) throw new Error("useBulkOrder must be used within BulkOrderProvider");
  return ctx;
}
