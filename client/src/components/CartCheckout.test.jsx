import { describe, expect, test } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import CartDrawer from "./CartDrawer";
import { installFakeApi, lastWhatsAppOrder } from "../test/fakeApi";
import { renderWithProviders, seedCart } from "../test/render";
import OpenDrawer from "../test/OpenDrawer";
import { SETTINGS } from "../test/fixtures";

function setupDrawer({ cart, settings } = {}) {
  const fetchMock = installFakeApi(settings ? { settings: { ...SETTINGS, ...settings } } : {});
  if (cart) seedCart(cart);
  renderWithProviders(<><OpenDrawer /><CartDrawer /></>);
  return fetchMock;
}
const drawer = () => screen.getByRole("dialog", { name: "Shopping cart" });

async function fillCheckout(user, { name = "Jane Doe", phone = "0712 345 678", location = "Elgon View, Eldoret" } = {}) {
  const dialog = screen.getByRole("dialog", { name: "Order details" });
  if (name) await user.type(within(dialog).getByLabelText("Full Name"), name);
  if (phone) await user.type(within(dialog).getByLabelText("Phone Number"), phone);
  if (location) await user.type(within(dialog).getByLabelText("Delivery Location"), location);
  return dialog;
}

describe("Cart drawer", () => {
  test("shows an empty state when there is nothing in the cart", async () => {
    setupDrawer();
    expect(await screen.findByText(/your cart is empty/i)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /order via whatsapp/i })).not.toBeInTheDocument();
  });

  test("lists line items with quantities and calculates subtotal and total", async () => {
    setupDrawer({ cart: { tomatoes: 2, chicken: 1.5 } }); // 2*100 + 1.5*500 = 950
    const d = within(await screen.findByText("Test Tomatoes").then(() => drawer()));
    expect(d.getByText("Test Chicken")).toBeInTheDocument();
    expect(d.getByText("2 kg")).toBeInTheDocument();
    expect(d.getByText("1.5 kg")).toBeInTheDocument();
    expect(d.getByText("Ksh 200")).toBeInTheDocument(); // line total
    expect(d.getByText("Ksh 750")).toBeInTheDocument(); // line total
    const totals = d.getByText("Subtotal").closest(".line");
    expect(totals).toHaveTextContent("Ksh 950");
    expect(d.getByText("Total").closest(".line")).toHaveTextContent("Ksh 950");
    expect(d.getByText("Delivery").closest(".line")).toHaveTextContent("To be confirmed");
  });

  test("adds a configured delivery fee to the total", async () => {
    setupDrawer({ cart: { tomatoes: 2 }, settings: { deliveryFee: 250 } });
    await screen.findByText("Test Tomatoes");
    await waitFor(() => expect(within(drawer()).getByText("Delivery").closest(".line")).toHaveTextContent("Ksh 250"));
    expect(within(drawer()).getByText("Total").closest(".line")).toHaveTextContent("Ksh 450");
  });

  test("quantity controls and remove update the totals", async () => {
    const user = userEvent.setup({ delay: null });
    setupDrawer({ cart: { tomatoes: 2, chicken: 1 } });
    await screen.findByText("Test Chicken");
    const d = within(drawer());

    await user.click(d.getAllByRole("button", { name: "Increase quantity" })[0]); // weight items step 0.5: tomatoes 2 -> 2.5 kg
    expect(d.getByText("2.5 kg")).toBeInTheDocument();
    expect(d.getByText("Subtotal").closest(".line")).toHaveTextContent("Ksh 750"); // 250 + 500

    await user.click(d.getByRole("button", { name: "Remove Test Chicken from cart" }));
    expect(d.queryByText("Test Chicken")).not.toBeInTheDocument();
    expect(d.getByText("Subtotal").closest(".line")).toHaveTextContent("Ksh 250");
  });

  test("an unpriced item is excluded from the total and flagged", async () => {
    setupDrawer({ cart: { tomatoes: 1, mystery_cut: 1 } });
    await screen.findByText("Test Mystery Cut");
    const d = within(drawer());
    expect(d.getByText("Subtotal").closest(".line")).toHaveTextContent("Ksh 100");
    expect(d.getByText("Awaiting price confirmation").closest(".line")).toHaveTextContent("1");
    expect(d.getAllByText("Price to be confirmed").length).toBeGreaterThan(0);
  });

  test("an item that no longer exists is dropped rather than breaking the cart", async () => {
    setupDrawer({ cart: { tomatoes: 1, discontinued_item: 4 } });
    expect(await screen.findByText("Test Tomatoes")).toBeInTheDocument();
    expect(within(drawer()).getByText("Subtotal").closest(".line")).toHaveTextContent("Ksh 100");
  });

  test("Captain Order is offered only for butchery meat and adds its flat fee", async () => {
    const user = userEvent.setup({ delay: null });
    setupDrawer({ cart: { kichinjio_beef: 1 } });
    await screen.findByText("Test Butchery Beef");
    const d = within(drawer());
    await user.click(d.getByRole("checkbox", { name: /captain order/i }));
    expect(d.getByText("Captain Order fee").closest(".line")).toHaveTextContent("Ksh 100");
    expect(d.getByText("Total").closest(".line")).toHaveTextContent("Ksh 900");
  });

  test("Captain Order is not offered for ordinary produce", async () => {
    setupDrawer({ cart: { tomatoes: 1 } });
    await screen.findByText("Test Tomatoes");
    expect(within(drawer()).queryByRole("checkbox", { name: /captain order/i })).not.toBeInTheDocument();
  });
});

describe("WhatsApp checkout", () => {
  test("validates required fields and never opens WhatsApp until they are valid", async () => {
    const user = userEvent.setup({ delay: null });
    setupDrawer({ cart: { tomatoes: 1 } });
    await user.click(await screen.findByRole("button", { name: /order via whatsapp/i }));
    const dialog = screen.getByRole("dialog", { name: "Order details" });

    await user.click(within(dialog).getByRole("button", { name: /order on whatsapp/i }));
    expect(within(dialog).getByText("Please enter your full name.")).toBeInTheDocument();
    expect(within(dialog).getByText("Please enter your phone number.")).toBeInTheDocument();
    expect(within(dialog).getByText("Please tell us where to deliver.")).toBeInTheDocument();
    expect(window.open).not.toHaveBeenCalled();
  });

  test.each([["12345"], ["+1 202 555 0100"], ["0712 34"], ["abcdefghij"]])(
    "rejects the non-Kenyan or malformed phone number %s",
    async (phone) => {
      const user = userEvent.setup({ delay: null });
      setupDrawer({ cart: { tomatoes: 1 } });
      await user.click(await screen.findByRole("button", { name: /order via whatsapp/i }));
      const dialog = await fillCheckout(user, { phone });
      await user.click(within(dialog).getByRole("button", { name: /order on whatsapp/i }));
      expect(within(dialog).getByText(/enter a valid kenyan number/i)).toBeInTheDocument();
      expect(window.open).not.toHaveBeenCalled();
    }
  );

  test.each([["0712 345 678"], ["+254 712 345 678"], ["0112345678"]])("accepts the Kenyan number %s", async (phone) => {
    const user = userEvent.setup({ delay: null });
    setupDrawer({ cart: { tomatoes: 1 } });
    await user.click(await screen.findByRole("button", { name: /order via whatsapp/i }));
    const dialog = await fillCheckout(user, { phone });
    await user.click(within(dialog).getByRole("button", { name: /order on whatsapp/i }));
    expect(window.open).toHaveBeenCalledTimes(1);
  });

  test("builds the order message and opens the configured WhatsApp number (mocked, never sent)", async () => {
    const user = userEvent.setup({ delay: null });
    const fetchMock = setupDrawer({ cart: { tomatoes: 2, chicken: 1.5, mystery_cut: 1 } });
    await user.click(await screen.findByRole("button", { name: /order via whatsapp/i }));
    const dialog = await fillCheckout(user);
    await user.type(within(dialog).getByLabelText(/delivery instructions/i), "Call at the gate");
    await user.click(within(dialog).getByRole("button", { name: /order on whatsapp/i }));

    expect(window.open).toHaveBeenCalledTimes(1);
    expect(window.open.mock.calls[0][1]).toBe("_blank");
    expect(window.open.mock.calls[0][2]).toBe("noopener,noreferrer");
    const order = lastWhatsAppOrder();
    expect(order.host).toBe("wa.me");
    expect(order.number).toBe("254700000001");
    expect(order.text).toBe([
      "Hello Fast Frosty Supplies 👋",
      "",
      "I would like to place an order.",
      "",
      "ORDER:",
      "",
      "1. Test Tomatoes × 2 kg — Ksh 200",
      "2. Test Chicken × 1.5 kg — Ksh 750",
      "3. Test Mystery Cut × 1 kg — Price to be confirmed",
      "",
      "Subtotal: Ksh 950",
      "Delivery: To be confirmed",
      "Total: Ksh 950",
      "Items awaiting price confirmation: 1",
      "",
      "CUSTOMER DETAILS:",
      "Name: Jane Doe",
      "Phone: 0712 345 678",
      "Delivery Location: Elgon View, Eldoret",
      "Instructions: Call at the gate",
      "",
      "Please confirm availability, delivery cost, payment details, and delivery time.",
      "",
      "Thank you.",
    ].join("\n"));
    // The only network traffic is to our own /api; nothing went to WhatsApp.
    expect(fetchMock.mock.calls.every((c) => String(c[0]).startsWith("/api/"))).toBe(true);
  });

  test("includes the Captain Order fee, a configured delivery fee and the preferred slot", async () => {
    const user = userEvent.setup({ delay: null });
    setupDrawer({ cart: { kichinjio_beef: 1 }, settings: { deliveryFee: 250 } });
    await screen.findByText("Test Butchery Beef");
    await user.click(within(drawer()).getByRole("checkbox", { name: /captain order/i }));
    await user.click(screen.getByRole("button", { name: /order via whatsapp/i }));
    const dialog = await fillCheckout(user);
    await user.type(within(dialog).getByLabelText(/preferred time/i), "14:30");
    await user.click(within(dialog).getByRole("button", { name: /order on whatsapp/i }));

    const { text } = lastWhatsAppOrder();
    expect(text).toContain("Subtotal: Ksh 800");
    expect(text).toContain("Captain Order fee: Ksh 100");
    expect(text).toContain("Delivery: Ksh 250");
    expect(text).toContain("Total: Ksh 1,150");
    expect(text).toContain("Preferred Delivery: 2:30 PM");
  });

  test("shows a confirmation, and finishing clears the cart", async () => {
    const user = userEvent.setup({ delay: null });
    setupDrawer({ cart: { tomatoes: 1 } });
    await user.click(await screen.findByRole("button", { name: /order via whatsapp/i }));
    const dialog = await fillCheckout(user);
    await user.click(within(dialog).getByRole("button", { name: /order on whatsapp/i }));

    expect(within(dialog).getByRole("heading", { name: /order ready/i })).toBeInTheDocument();
    expect(within(dialog).getByRole("link", { name: /reopen whatsapp/i }).href).toMatch(/^https:\/\/wa\.me\/254700000001\?text=/);
    expect(JSON.parse(localStorage.getItem("ffs_customer_v1"))).toMatchObject({ name: "Jane Doe" });

    await user.click(within(dialog).getByRole("button", { name: /done, back to shopping/i }));
    await waitFor(() => expect(JSON.parse(localStorage.getItem("ffs_cart_v1"))).toEqual({}));
  });
});
