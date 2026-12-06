import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.couv.sanctuary",
  appName: "COUV",
  webDir: "dist",
  backgroundColor: "#071b24",
  server: {
    // Serve bundled assets on a secure local origin; never load the preview URL.
    androidScheme: "https",
    hostname: "localhost",
    cleartext: false,
  },
  plugins: {
    SystemBars: { insetsHandling: "native", style: "DARK", hidden: true },
  },
  android: {
    backgroundColor: "#071b24",
    allowMixedContent: false,
    captureInput: true,
    minWebViewVersion: 111,
    webContentsDebuggingEnabled: false,
  },
};

export default config;
