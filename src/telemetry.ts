import { trackError } from "./analytics.ts";

function loadScript(src: string, data: Record<string, string>, onerror?: () => void) {
  const script = document.createElement("script");
  script.src = src;
  script.defer = true;
  Object.assign(script.dataset, data);
  if (onerror) script.onerror = onerror;
  document.head.append(script);
}

/** Same queue, script and data attributes as @vercel/analytics 2.0.1. */
function vercelAnalytics() {
  window.va ??= (...params) => {
    (window.vaq ??= []).push(params);
  };
  window.vam = "production";
  // Page views are sent by hand below, with the route name.
  loadScript(
    "/_vercel/insights/script.js",
    { sdkn: "@vercel/analytics", sdkv: "2.0.1", disableAutoTrack: "1" },
    () => console.log("[Vercel Web Analytics] Failed to load script."),
  );
  window.va("pageview", { route: "/", path: location.pathname });
}

/** Same queue, script and data attributes as @vercel/speed-insights 2.1.1. */
function vercelSpeedInsights() {
  window.si ??= (...params) => {
    (window.siq ??= []).push(params);
  };
  loadScript(
    "/_vercel/speed-insights/script.js",
    { sdkn: "@vercel/speed-insights", sdkv: "2.1.1", route: "/" },
    () => console.log("[Vercel Speed Insights] Failed to load script."),
  );
}

function googleAnalytics(id: string) {
  const layer = (window.dataLayer ??= []);
  // gtag.js only understands the `arguments` object, not an array.
  window.gtag = function () {
    layer.push(arguments);
  };
  window.gtag("js", new Date());
  window.gtag("config", id);
  loadScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`, {});
}

/** Vercel Web Analytics, Speed Insights, Google Analytics (if configured) and error reporting. */
export function startTelemetry() {
  window.addEventListener("error", (e) => trackError(e.error ?? e.message, "window"));
  window.addEventListener("unhandledrejection", (e) => trackError(e.reason, "promise"));
  if (__DEV__) return;
  vercelAnalytics();
  vercelSpeedInsights();
  if (__GA_ID__) googleAnalytics(__GA_ID__);
}
