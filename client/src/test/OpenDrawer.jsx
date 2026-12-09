import { useEffect } from "react";
import { useCart } from "../cart/cartStore";

// Opens the cart drawer on mount, standing in for the header's Cart button.
export default function OpenDrawer() {
  const { openDrawer } = useCart();
  useEffect(() => { openDrawer(); }, [openDrawer]);
  return null;
}
