import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

// Open layers, innermost last. Only the top layer reacts to Escape / Tab so a
// checkout dialog opened from the cart drawer doesn't also close the drawer.
const stack = [];

function focusables(root) {
  return [...root.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null || el === document.activeElement);
}

// Renders its children in a portal on <body> and, while mounted:
//  - makes every other body child `inert` (keyboard/AT can't reach the page behind)
//  - moves focus into the dialog (`data-autofocus` element, else first focusable)
//  - traps Tab inside it and closes on Escape
//  - restores focus to whatever opened it
export default function ModalLayer({ onClose, children }) {
  const rootRef = useRef(null);
  const closeRef = useRef(onClose);
  useEffect(() => { closeRef.current = onClose; });

  useEffect(() => {
    const root = rootRef.current;
    const opener = document.activeElement;
    const inerted = [...document.body.children].filter(
      (el) => el !== root && el.tagName !== "SCRIPT" && !el.hasAttribute("inert")
    );
    inerted.forEach((el) => el.setAttribute("inert", ""));
    stack.push(root);

    const dialog = root.querySelector('[role="dialog"]') || root;
    (dialog.querySelector("[data-autofocus]") || focusables(dialog)[0] || dialog).focus();

    function onKey(e) {
      if (stack[stack.length - 1] !== root) return;
      if (e.key === "Escape") {
        e.stopPropagation();
        closeRef.current?.();
      } else if (e.key === "Tab") {
        const items = focusables(dialog);
        if (items.length === 0) { e.preventDefault(); return; }
        const first = items[0];
        const last = items[items.length - 1];
        if (!dialog.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
        else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    }
    document.addEventListener("keydown", onKey);

    return () => {
      document.removeEventListener("keydown", onKey);
      stack.splice(stack.indexOf(root), 1);
      inerted.forEach((el) => el.removeAttribute("inert"));
      if (opener && opener.isConnected && typeof opener.focus === "function") opener.focus();
    };
  }, []);

  return createPortal(<div ref={rootRef}>{children}</div>, document.body);
}
