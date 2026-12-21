import { createApp } from "./app.ts";
import { startTelemetry } from "./telemetry.ts";

startTelemetry();
document.body.prepend(createApp());

// esbuild's dev server announces every rebuild.
if (__DEV__)
  new EventSource("/esbuild").addEventListener("change", () => location.reload());
