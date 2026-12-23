import { DefaultLoadingManager } from "three";
// The single-file export supplies object URLs for the same requests used by Vite.
if (globalThis.inletFiles) {
  DefaultLoadingManager.setURLModifier(
    (url) => globalThis.inletFiles[url] ?? url,
  );
}
