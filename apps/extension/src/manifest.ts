import type { ManifestV3Export } from "@crxjs/vite-plugin";

const manifest: ManifestV3Export = {
  manifest_version: 3,
  name: "Vibe Extension",
  version: "0.0.0",
  action: {
    default_title: "Vibe",
    default_popup: "popup.html"
  },
  background: {
    service_worker: "src/background.ts",
    type: "module"
  },
  permissions: ["storage"],
  host_permissions: ["http://localhost:3000/*", "https://*/*"]
};

export default manifest;

