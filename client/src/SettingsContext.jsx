import { useEffect, useState } from "react";
import { api } from "./api";
import { SettingsContext } from "./settingsStore";

// Business-wide config (WhatsApp numbers, delivery fee) fetched once from the
// backend, which itself reads it from an env var — never hardcoded in
// components. See server/index.js SETTINGS.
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
