import { describe, expect, test } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Shop from "./Shop";
import CategoryPage from "./CategoryPage";
import { Route, Routes } from "react-router-dom";
import { installFakeApi } from "../test/fakeApi";
import { renderWithProviders } from "../test/render";

const productRequests = (fetchMock) =>
  fetchMock.mock.calls.map((c) => c[0]).filter((u) => u.startsWith("/api/products"));

describe("Shop page", () => {
  test("renders the catalogue grouped by category, plus bundles", async () => {
    installFakeApi();
    renderWithProviders(<Shop />, { route: "/shop" });
    expect(screen.getByText("Loading products…")).toBeInTheDocument();

    expect(await screen.findByRole("heading", { name: "Popular Products" })).toBeInTheDocument();
    for (const heading of ["Vegetables", "Fruits", "Meat & Poultry"]) {
      expect(screen.getByRole("heading", { name: heading, level: 2 })).toBeInTheDocument();
    }
    expect(await screen.findByRole("heading", { name: "Produce Bundles" })).toBeInTheDocument();
    expect(screen.getAllByText("Test Tomatoes").length).toBeGreaterThan(0);
    expect(screen.getByText("Test Chicken")).toBeInTheDocument();
  });

  test("selecting a category tab requests only that category", async () => {
    const user = userEvent.setup({ delay: null });
    const fetchMock = installFakeApi();
    renderWithProviders(<Shop />, { route: "/shop" });
    await screen.findByRole("heading", { name: "Popular Products" });

    await user.click(screen.getByRole("button", { name: "Fruits" }));

    await waitFor(() => expect(screen.queryByText("Test Tomatoes")).not.toBeInTheDocument());
    expect(screen.getByText("Test Bananas")).toBeInTheDocument();
    expect(screen.getByText("Test Sold Out Mango")).toBeInTheDocument();
    expect(productRequests(fetchMock).at(-1)).toBe("/api/products?sort=popular&category=Fruits");
  });

  test("searching sends the trimmed query and shows only matches", async () => {
    const user = userEvent.setup({ delay: null });
    const fetchMock = installFakeApi();
    renderWithProviders(<Shop />, { route: "/shop" });
    await screen.findByRole("heading", { name: "Popular Products" });

    await user.type(screen.getByPlaceholderText(/search for tomatoes/i), "  kuku ");

    expect(await screen.findByText("Test Chicken")).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByText("Test Bananas")).not.toBeInTheDocument());
    expect(productRequests(fetchMock).at(-1)).toBe("/api/products?sort=popular&search=kuku");
  });

  test("changing the sort order re-queries with the new sort", async () => {
    const user = userEvent.setup({ delay: null });
    const fetchMock = installFakeApi();
    renderWithProviders(<Shop />, { route: "/shop" });
    await screen.findByRole("heading", { name: "Popular Products" });

    await user.selectOptions(screen.getByLabelText("Sort products"), "price_asc");

    await waitFor(() => expect(productRequests(fetchMock).at(-1)).toBe("/api/products?sort=price_asc"));
  });

  test("shows an empty state when nothing matches the search", async () => {
    const user = userEvent.setup({ delay: null });
    installFakeApi();
    renderWithProviders(<Shop />, { route: "/shop" });
    await screen.findByRole("heading", { name: "Popular Products" });

    await user.type(screen.getByPlaceholderText(/search for tomatoes/i), "zzzz-no-such-item");

    expect(await screen.findByText("No products match your search.")).toBeInTheDocument();
  });

  test("survives the products API failing (no crash, no stale loading spinner)", async () => {
    installFakeApi({ failing: ["/api/products", "/api/bundles"] });
    renderWithProviders(<Shop />, { route: "/shop" });
    await waitFor(() => expect(screen.queryByText("Loading products…")).not.toBeInTheDocument());
    expect(screen.getByRole("heading", { name: "Shop Fresh Food" })).toBeInTheDocument();
    expect(screen.queryByText("Test Tomatoes")).not.toBeInTheDocument();
  });
});

describe("Category page", () => {
  const renderCategory = (route) =>
    renderWithProviders(
      <Routes><Route path="/shop/:slug" element={<CategoryPage />} /></Routes>,
      { route }
    );

  test("lists only the products in that category", async () => {
    const fetchMock = installFakeApi();
    renderCategory("/shop/fruits");
    expect(await screen.findByText("Test Bananas")).toBeInTheDocument();
    expect(screen.queryByText("Test Tomatoes")).not.toBeInTheDocument();
    expect(productRequests(fetchMock)[0]).toBe("/api/products?category=Fruits&sort=popular");
  });

  test("an unknown category slug shows a not-found message with a way back", () => {
    installFakeApi();
    renderCategory("/shop/not-a-category");
    expect(screen.getByText(/category not found/i)).toBeInTheDocument();
    expect(within(screen.getByText(/category not found/i)).getByRole("link", { name: "Back to Shop" })).toHaveAttribute("href", "/shop");
  });
});
