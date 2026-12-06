import { useEffect, useRef } from "react";
import { Capacitor } from "@capacitor/core";
import type { PluginListenerHandle } from "@capacitor/core";

/** Close the current in-game layer before Android's Back button minimizes COUV. */
export function useAndroidBack(handleBack: () => boolean) {
  const handler = useRef(handleBack);
  handler.current = handleBack;
  useEffect(() => {
    if (Capacitor.getPlatform() !== "android") return;
    let disposed = false;
    let listener: PluginListenerHandle | undefined;
    void import("@capacitor/app").then(async ({ App }) => {
      const handle = await App.addListener("backButton", () => {
        if (!handler.current()) void App.minimizeApp();
      });
      if (disposed) await handle.remove();
      else listener = handle;
    });
    return () => {
      disposed = true;
      void listener?.remove();
    };
  }, []);
}
