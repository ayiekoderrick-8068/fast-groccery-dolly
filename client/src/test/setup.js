import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, vi } from "vitest";
import { cleanup, configure } from "@testing-library/react";

// Role queries normally compute CSS visibility for every ancestor, which is
// very slow on full pages in jsdom and made the heaviest tests time out under
// CPU contention. Stylesheets are not loaded in tests anyway, so nothing is
// hidden by CSS; conditionally rendered UI is still absent from the DOM.
configure({ defaultHidden: true });

// jsdom has no layout engine; these are called by the app but irrelevant here.
Element.prototype.scrollIntoView = vi.fn();
window.scrollTo = vi.fn();
globalThis.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

beforeEach(() => {
  localStorage.clear();
  // A test must never open a real WhatsApp link. Individual tests assert on
  // this mock to inspect the wa.me URL the app *would* have opened.
  vi.spyOn(window, "open").mockImplementation(() => null);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  document.body.style.overflow = "";
});
