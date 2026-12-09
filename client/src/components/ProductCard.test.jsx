import { describe, expect, test } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ProductCard from "./ProductCard";
import { installFakeApi } from "../test/fakeApi";
import { renderWithProviders } from "../test/render";
import { useCart } from "../cart/cartStore";
import { PRODUCTS } from "../test/fixtures";

const [tomatoes, bananas, chicken, , soldOut, mystery] = PRODUCTS;

function CartProbe() {
  const { cart, count } = useCart();
  return <output data-testid="cart">{JSON.stringify(cart)}|{count}</output>;
}
const renderCard = (product) => {
  installFakeApi();
  return renderWithProviders(<><ProductCard product={product} /><CartProbe /></>);
};
const cartState = () => screen.getByTestId("cart").textContent;

describe("ProductCard rendering", () => {
  test("shows name, price per unit, stock status, badges, image and a product link", () => {
    renderCard(tomatoes);
    expect(screen.getByText("Test Tomatoes")).toBeInTheDocument();
    expect(screen.getByText("Ksh 100")).toBeInTheDocument();
    expect(screen.getByText("/ kg")).toBeInTheDocument();
    expect(screen.getByText("In Stock")).toBeInTheDocument();
    expect(screen.getByText("Best Seller")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Test Tomatoes" })).toHaveAttribute("src", "/images/tomatoes.jpg");
    // Both the image link and the name link go to the product page.
    const links = screen.getAllByRole("link", { name: "Test Tomatoes" });
    expect(links.length).toBeGreaterThan(0);
    links.forEach((l) => expect(l).toHaveAttribute("href", "/product/tomatoes"));
  });

  test("flags low stock", () => {
    renderCard(bananas);
    expect(screen.getByText("Low Stock")).toBeInTheDocument();
  });

  test("an out-of-stock product cannot be added to the cart", () => {
    renderCard(soldOut);
    expect(screen.getByText("Out of Stock")).toBeInTheDocument();
    expect(screen.getByText("Unavailable")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /add to cart/i })).not.toBeInTheDocument();
  });

  test("an unconfirmed price is never shown as Ksh 0; the customer is sent to WhatsApp instead", async () => {
    renderCard(mystery);
    expect(screen.getAllByText("Price to be confirmed").length).toBeGreaterThan(0);
    expect(screen.getByText("Price on request")).toBeInTheDocument();
    expect(screen.queryByText("Ksh 0")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /add to cart/i })).not.toBeInTheDocument();
    const link = screen.getByRole("link", { name: /request on whatsapp/i });
    // The number arrives with the async settings fetch. It is an <a>, never auto-opened.
    await waitFor(() => expect(link.href).toMatch(/^https:\/\/wa\.me\/254700000001\?text=/));
    expect(window.open).not.toHaveBeenCalled();
  });
});

describe("ProductCard quantity and add to cart", () => {
  test("weight products step in 0.5 kg and can't go below the minimum", async () => {
    const user = userEvent.setup({ delay: null });
    renderCard(chicken);
    const dec = screen.getByRole("button", { name: /decrease quantity of test chicken/i });
    const inc = screen.getByRole("button", { name: /increase quantity of test chicken/i });
    expect(screen.getByText("0.5 kg")).toBeInTheDocument();
    expect(dec).toBeDisabled();
    await user.click(inc);
    await user.click(inc);
    expect(screen.getByText("1.5 kg")).toBeInTheDocument();
    await user.click(dec);
    expect(screen.getByText("1 kg")).toBeInTheDocument();
  });

  test("adds the chosen quantity to the cart, then resets the stepper", async () => {
    const user = userEvent.setup({ delay: null });
    renderCard(chicken);
    await user.click(screen.getByRole("button", { name: /increase quantity/i })); // 1 kg
    await user.click(screen.getByRole("button", { name: /add to cart/i }));
    expect(cartState()).toBe('{"chicken":1}|1');
    expect(screen.getByText("0.5 kg")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /add to cart/i }));
    expect(cartState()).toBe('{"chicken":1.5}|2');
  });

  test("count products step by one and stop at the available stock", async () => {
    const user = userEvent.setup({ delay: null });
    renderCard(bananas); // stock 3
    const inc = screen.getByRole("button", { name: /increase quantity/i });
    await user.click(inc);
    await user.click(inc);
    expect(inc).toBeDisabled();
    await user.click(screen.getByRole("button", { name: /add to cart/i }));
    expect(cartState()).toBe('{"bananas":3}|3');
  });
});
