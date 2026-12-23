import { DefaultLoadingManager } from "three";
// The single-file export supplies object URLs for the same requests used by Vite.
if (globalThis.torontoFiles) {
  DefaultLoadingManager.setURLModifier(
    (url) => globalThis.torontoFiles[url] ?? url,
  );
}
