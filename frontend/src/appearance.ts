import { useEffect, useLayoutEffect, useState } from "react";
import { api } from "./api";

export type Theme = "light" | "dark" | "system";
const system = window.matchMedia("(prefers-color-scheme: dark)");
const path = "/account/theme/";

export function useAppearance() {
  const [theme, setTheme] = useState<Theme>("system");
  const [night, setNight] = useState(system.matches);
  const [busy, setBusy] = useState(true);
  const [failed, setFailed] = useState(false);
  const dark = theme === "system" ? night : theme === "dark";

  useEffect(() => {
    let active = true;
    const sync = () => setNight(system.matches);
    system.addEventListener("change", sync);
    sync();
    void api<{ theme: Theme }>(path)
      .then((data) => {
        if (active) setTheme(data.theme);
      })
      .catch(() => {
        if (active) setFailed(true);
      })
      .finally(() => {
        if (active) setBusy(false);
      });
    return () => {
      active = false;
      system.removeEventListener("change", sync);
    };
  }, []);

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    return () => {
      delete document.documentElement.dataset.theme;
    };
  }, [dark]);

  async function save(next: Theme) {
    if (busy) return;
    setBusy(true);
    setFailed(false);
    try {
      const result = await api<{ theme: Theme }>(path, "PUT", { theme: next });
      setTheme(result.theme);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  return { theme, dark, busy, failed, save };
}
