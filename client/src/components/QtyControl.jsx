import { qtyStep, formatQty } from "../lib/product";

// A +/- stepper that knows the difference between count items (1, 2, 3...)
// and weight items (0.5kg steps). `qty` is the current quantity (0 means
// "not in cart yet" and the caller should render an Add button instead).
export default function QtyControl({ item, qty, onChange, max = Infinity, size = "sm" }) {
  const step = qtyStep(item);
  const dec = () => onChange(Math.max(0, round(qty - step)));
  const inc = () => onChange(round(Math.min(max, qty + step)));

  return (
    <div className={`stepper ${size === "lg" ? "stepper-lg" : ""}`}>
      <button onClick={dec} aria-label="Decrease quantity">−</button>
      <span>{formatQty(item, qty)}</span>
      <button onClick={inc} aria-label="Increase quantity" disabled={qty + step > max}>+</button>
    </div>
  );
}

function round(n) {
  return Math.round(n * 100) / 100;
}
