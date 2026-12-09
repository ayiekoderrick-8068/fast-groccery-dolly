import { describe, expect, test } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import BulkOrders from "./BulkOrders";
import { installFakeApi, lastWhatsAppOrder } from "../test/fakeApi";
import { renderWithProviders } from "../test/render";

const setup = () => {
  installFakeApi();
  return renderWithProviders(<BulkOrders />, { route: "/bulk-orders" });
};
const fieldFor = (label) => screen.getByText(label).closest(".form-field").querySelector("input");
const sendButton = () => screen.getByRole("button", { name: /send bulk order on whatsapp/i });

async function addTomatoRow(user, qty = "12") {
  await user.click(screen.getByRole("button", { name: "+ Add Item" }));
  await user.type(screen.getByPlaceholderText("Type a product name..."), "test tom");
  await user.click(await screen.findByRole("button", { name: /Test Tomatoes — Ksh 100\/kg/ }));
  const qtyInput = screen.getByRole("spinbutton");
  await user.clear(qtyInput);
  await user.type(qtyInput, qty);
}

describe("Bulk order builder", () => {
  test("starts empty with guidance", () => {
    setup();
    expect(screen.getByText(/no items yet/i)).toBeInTheDocument();
    expect(screen.getByText("Your bulk order is empty.")).toBeInTheDocument();
  });

  test("picking a catalogue suggestion fills the price, and bulk pricing applies at the minimum quantity", async () => {
    const user = userEvent.setup({ delay: null });
    setup();
    await addTomatoRow(user, "5");
    expect(screen.getAllByText("Ksh 500").length).toBeGreaterThan(0); // 5 kg x Ksh 100

    const qtyInput = screen.getByRole("spinbutton");
    await user.clear(qtyInput);
    await user.type(qtyInput, "12"); // >= bulkMinimum 10 -> Ksh 90/kg
    expect(screen.getAllByText("Ksh 1,080").length).toBeGreaterThan(0);
    expect(screen.getByText("Estimated Total").closest(".line")).toHaveTextContent("Ksh 1,080");
  });

  test("an item that isn't in the catalogue is allowed but marked Price to be confirmed", async () => {
    const user = userEvent.setup({ delay: null });
    setup();
    await user.click(screen.getByRole("button", { name: "+ Add Item" }));
    await user.type(screen.getByPlaceholderText("Type a product name..."), "Dragon fruit");
    await user.tab();
    await waitFor(() => expect(screen.getAllByText("Price to be confirmed").length).toBeGreaterThan(0));
    expect(screen.getByText("1 awaiting confirmation")).toBeInTheDocument();
  });

  test("zero and negative quantities are rejected", async () => {
    const user = userEvent.setup({ delay: null });
    setup();
    await addTomatoRow(user, "5");
    const qtyInput = screen.getByRole("spinbutton");
    await user.clear(qtyInput); // empty is allowed while typing
    await user.type(qtyInput, "0");
    expect(qtyInput).toHaveValue(null); // 0 rejected, input stays empty
    await user.type(qtyInput, "-3");
    expect(qtyInput).toHaveValue(null); // negative rejected too
    await user.type(qtyInput, "7");
    expect(qtyInput).toHaveValue(7);
  });

  test("pasting a list converts it into matched rows, ready to edit", async () => {
    const user = userEvent.setup({ delay: null });
    setup();
    await waitFor(() => expect(screen.getByRole("button", { name: "Paste List" })).toBeEnabled());
    await user.click(screen.getByRole("button", { name: "Paste List" }));
    expect(screen.getByRole("button", { name: "Convert to Order" })).toBeDisabled();

    await user.click(screen.getByPlaceholderText(/Tomatoes 20kg/));
    await user.paste("Test Tomatoes 20 kg\nDragon fruit 3 kg");
    await user.click(screen.getByRole("button", { name: "Convert to Order" }));

    expect(await screen.findByText("Imported 2 items.")).toBeInTheDocument();
    expect(screen.getByDisplayValue("Test Tomatoes")).toBeInTheDocument();
    expect(screen.getByDisplayValue("Dragon fruit")).toBeInTheDocument();
    expect(screen.getByDisplayValue("20")).toBeInTheDocument();
    expect(screen.getByText("Estimated Total").closest(".line")).toHaveTextContent("Ksh 1,800"); // 20 kg at the bulk rate of Ksh 90
    expect(screen.getByText("1 awaiting confirmation")).toBeInTheDocument();
  });

  test("a product repeated within one pasted list is merged, not silently dropped", async () => {
    const user = userEvent.setup({ delay: null });
    setup();
    await waitFor(() => expect(screen.getByRole("button", { name: "Paste List" })).toBeEnabled());
    await user.click(screen.getByRole("button", { name: "Paste List" }));
    await user.click(screen.getByPlaceholderText(/Tomatoes 20kg/));
    await user.paste("Test Tomatoes 20 kg\nDragon fruit 3 kg\nTest Tomatoes 5 kg");
    await user.click(screen.getByRole("button", { name: "Convert to Order" }));

    expect(await screen.findByText("Imported 3 items (1 merged with existing items).")).toBeInTheDocument();
    expect(screen.getAllByDisplayValue("Test Tomatoes")).toHaveLength(1);
    expect(screen.getByDisplayValue("25")).toBeInTheDocument(); // 20 + 5, nothing lost
    expect(screen.getByText("Estimated Total").closest(".line")).toHaveTextContent("Ksh 2,250"); // 25 kg at the bulk rate of Ksh 90
  });

  test("pasting a product that is already in the order adds to the existing row", async () => {
    const user = userEvent.setup({ delay: null });
    setup();
    await addTomatoRow(user, "12");
    await user.click(screen.getByRole("button", { name: "Paste List" }));
    await user.click(screen.getByPlaceholderText(/Tomatoes 20kg/));
    await user.paste("20 kg Test Tomatoes");
    await user.click(screen.getByRole("button", { name: "Convert to Order" }));

    expect(await screen.findByText("Imported 1 item (1 merged with existing items).")).toBeInTheDocument();
    expect(screen.getAllByDisplayValue("Test Tomatoes")).toHaveLength(1);
    expect(screen.getByDisplayValue("32")).toBeInTheDocument(); // 12 + 20
  });

  test("clearing the order asks for confirmation first", async () => {
    const user = userEvent.setup({ delay: null });
    setup();
    await addTomatoRow(user);
    await user.click(screen.getByRole("button", { name: "Clear Order" }));
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.getByDisplayValue("Test Tomatoes")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Clear Order" }));
    await user.click(screen.getByRole("button", { name: "Yes, clear" }));
    expect(screen.getByText(/no items yet/i)).toBeInTheDocument();
  });
});

describe("Bulk order WhatsApp submission", () => {
  test("does nothing when the order is empty", async () => {
    const user = userEvent.setup({ delay: null });
    setup();
    await user.click(sendButton());
    expect(window.open).not.toHaveBeenCalled();
  });

  test("requires name, phone and (for delivery) a location", async () => {
    const user = userEvent.setup({ delay: null });
    setup();
    await addTomatoRow(user);
    await user.click(sendButton());
    expect(screen.getByText("Please enter your full name.")).toBeInTheDocument();
    expect(screen.getByText("Please enter your phone number.")).toBeInTheDocument();
    expect(screen.getByText("Please enter a delivery location.")).toBeInTheDocument();
    expect(window.open).not.toHaveBeenCalled();
  });

  test("pickup orders don't need a delivery location", async () => {
    const user = userEvent.setup({ delay: null });
    setup();
    await addTomatoRow(user);
    await user.type(fieldFor("Full Name *"), "Jane Doe");
    await user.type(fieldFor("Phone Number *"), "0712345678");
    await user.click(screen.getByRole("button", { name: "Pickup" }));
    expect(screen.queryByText("Delivery Location *")).not.toBeInTheDocument();
    await user.click(sendButton());
    expect(window.open).toHaveBeenCalledTimes(1);
    expect(lastWhatsAppOrder().text).toContain("FULFILMENT:\nPickup");
  });

  test("sends a complete bulk request to the wholesale number (mocked) and confirms with a reference", async () => {
    const user = userEvent.setup({ delay: null });
    setup();
    await addTomatoRow(user, "12");
    await user.type(fieldFor("Full Name *"), "Jane Doe");
    await user.type(fieldFor("Phone Number *"), "0712345678");
    await user.type(screen.getByPlaceholderText("e.g. Westlands, Nairobi"), "Westlands");
    await user.click(sendButton());

    expect(window.open).toHaveBeenCalledTimes(1);
    const order = lastWhatsAppOrder();
    expect(order.host).toBe("wa.me");
    expect(order.number).toBe("254700000002"); // wholesale number, not the retail one
    expect(order.text).toMatch(/Reference:\nFFS-BULK-\d{4}\n/);
    expect(order.text).toContain("BULK ORDER REQUEST");
    expect(order.text).toContain("1. Test Tomatoes\n12 kg × Ksh 90\nKsh 1,080");
    expect(order.text).toContain("ESTIMATED TOTAL:\nKsh 1,080");
    expect(order.text).toContain("Location:\nWestlands");

    expect(await screen.findByRole("heading", { name: /bulk order sent/i })).toBeInTheDocument();
    expect(screen.getByText(/FFS-BULK-\d{4}/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /start a new bulk order/i }));
    expect(await screen.findByText(/no items yet/i)).toBeInTheDocument();
  });

  test("invoice fields appear only when an invoice is requested and are included in the message", async () => {
    const user = userEvent.setup({ delay: null });
    setup();
    await addTomatoRow(user);
    expect(screen.queryByText("KRA PIN")).not.toBeInTheDocument();
    await user.click(screen.getByRole("checkbox", { name: /i need an invoice/i }));
    const kra = within(screen.getByText("KRA PIN").closest(".form-field")).getByRole("textbox");
    await user.type(kra, "A000000000Z");
    await user.type(fieldFor("Full Name *"), "Jane Doe");
    await user.type(fieldFor("Phone Number *"), "0712345678");
    await user.type(screen.getByPlaceholderText("e.g. Westlands, Nairobi"), "Westlands");
    await user.click(sendButton());
    expect(lastWhatsAppOrder().text).toContain("INVOICE REQUIRED:\nYes\nKRA PIN: A000000000Z");
  });
});
