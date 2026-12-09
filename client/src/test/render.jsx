import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { SettingsProvider } from "../SettingsContext";
import { CartProvider } from "../cart/CartContext";
import { BulkOrderProvider } from "../bulk/BulkOrderContext";

// Same provider stack as main.jsx, with an in-memory router.
export function renderWithProviders(ui, { route = "/" } = {}) {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <SettingsProvider>
        <CartProvider>
          <BulkOrderProvider>{ui}</BulkOrderProvider>
        </CartProvider>
      </SettingsProvider>
    </MemoryRouter>
  );
}

export function seedCart(cart) {
  localStorage.setItem("ffs_cart_v1", JSON.stringify(cart));
}
