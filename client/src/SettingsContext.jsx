import { createContext, useContext, useEffect, useState } from "react";
import { api } from "./api";

// Business-wide config (WhatsApp numbers, delivery fee) fetched once from the
// backend, which itself reads it from an env var — never hardcoded in
// components. See server/index.js SETTINGS.
const SettingsContext = createContext(null);

const DEFAULTS = {
  whatsappNumber: "",
  wholesaleWhatsappNumber: "",
  deliveryFee: null,
  captainOrderFee: 100,
};

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULTS);
  useEffect(() => {
    api.settings().then(setSettings).catch(() => {});
  }, []);
  return <SettingsContext.Provider value={settings}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useSettings must be used within SettingsProvider");
  return ctx;
}

export function whatsappLink(number, text) {
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}
