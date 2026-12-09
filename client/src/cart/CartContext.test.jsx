import { describe, expect, test } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { CartProvider } from "./CartContext";
import { useCart } from "./cartStore";

const setup = () => renderHook(() => useCart(), { wrapper: CartProvider });

describe("CartProvider quantities", () => {
  test("starts empty", () => {
    const { result } = setup();
    expect(result.current.cart).toEqual({});
    expect(result.current.count).toBe(0);
  });

  test("adding the same product accumulates its quantity", () => {
    const { result } = setup();
    act(() => result.current.addToCart("tomatoes", 1));
    act(() => result.current.addToCart("tomatoes", 2));
    expect(result.current.cart).toEqual({ tomatoes: 3 });
  });

  test("half-kilo additions do not accumulate float error", () => {
    const { result } = setup();
    for (let i = 0; i < 3; i++) act(() => result.current.addToCart("beef", 0.1));
    expect(result.current.cart.beef).toBe(0.3); // 0.1 + 0.1 + 0.1 === 0.30000000000000004 unrounded
  });

  test("cannot add beyond available stock", () => {
    const { result } = setup();
    act(() => result.current.addToCart("bananas", 2, 3));
    act(() => result.current.addToCart("bananas", 2, 3)); // would be 4 > 3
    expect(result.current.cart.bananas).toBe(2);
    act(() => result.current.addToCart("bananas", 1, 3)); // exactly the stock is allowed
    expect(result.current.cart.bananas).toBe(3);
  });

  test("setQty replaces the quantity, and zero or negative removes the line", () => {
    const { result } = setup();
    act(() => result.current.addToCart("a", 1));
    act(() => result.current.addToCart("b", 1));
    act(() => result.current.setQty("a", 4.5));
    expect(result.current.cart.a).toBe(4.5);
    act(() => result.current.setQty("a", 0));
    expect(result.current.cart).toEqual({ b: 1 });
    act(() => result.current.setQty("b", -2));
    expect(result.current.cart).toEqual({});
  });

  test("removeFromCart removes only that line", () => {
    const { result } = setup();
    act(() => result.current.addToCart("a", 1));
    act(() => result.current.addToCart("b", 2));
    act(() => result.current.removeFromCart("a"));
    expect(result.current.cart).toEqual({ b: 2 });
  });

  test("badge count rounds fractional weights up to whole items", () => {
    const { result } = setup();
    act(() => result.current.addToCart("beef", 0.5)); // counts as 1
    act(() => result.current.addToCart("potatoes", 2)); // 2
    act(() => result.current.addToCart("chicken", 1.5)); // 2
    expect(result.current.count).toBe(5);
  });

  test("clearCart empties the cart and resets the Captain Order flag", () => {
    const { result } = setup();
    act(() => result.current.addToCart("a", 1));
    act(() => result.current.setCaptainOrder(true));
    act(() => result.current.clearCart());
    expect(result.current.cart).toEqual({});
    expect(result.current.captainOrder).toBe(false);
  });

  test("the drawer opens and closes", () => {
    const { result } = setup();
    expect(result.current.isDrawerOpen).toBe(false);
    act(() => result.current.openDrawer());
    expect(result.current.isDrawerOpen).toBe(true);
    act(() => result.current.closeDrawer());
    expect(result.current.isDrawerOpen).toBe(false);
  });
});

describe("CartProvider persistence", () => {
  test("saves the cart to localStorage and restores it on the next load", () => {
    const first = setup();
    act(() => first.result.current.addToCart("tomatoes", 2));
    expect(JSON.parse(localStorage.getItem("ffs_cart_v1"))).toEqual({ tomatoes: 2 });
    first.unmount();

    const second = setup();
    expect(second.result.current.cart).toEqual({ tomatoes: 2 });
  });

  test("a corrupted saved cart is ignored instead of crashing the app", () => {
    localStorage.setItem("ffs_cart_v1", "{not json");
    const { result } = setup();
    expect(result.current.cart).toEqual({});
  });

  test("works when storage is unavailable (private mode)", () => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = () => { throw new Error("QuotaExceeded"); };
    try {
      const { result } = setup();
      act(() => result.current.addToCart("a", 1));
      expect(result.current.cart).toEqual({ a: 1 });
    } finally {
      Storage.prototype.setItem = original;
    }
  });
});

describe("useCart", () => {
  test("throws a clear error outside the provider", () => {
    expect(() => renderHook(() => useCart())).toThrow("useCart must be used within CartProvider");
  });
});
