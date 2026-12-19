import { track as vercelTrack } from "@vercel/analytics";

type Props = Record<string, string | number | boolean | null>;

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

/**
 * Send one product event to every analytics backend that is loaded.
 * Never throws: telemetry must not break the app.
 */
export function track(name: string, props: Props = {}) {
  try {
    vercelTrack(name, props);
  } catch {
    /* analytics unavailable */
  }
  try {
    window.gtag?.("event", name, props);
  } catch {
    /* gtag unavailable */
  }
}

/** Report an uncaught client error (GA4 "exception" + a Vercel custom event). */
export function trackError(error: unknown, source: string) {
  const message =
    error instanceof Error ? error.message : String(error ?? "unknown");
  const description = `${source}: ${message}`.slice(0, 150);
  try {
    window.gtag?.("event", "exception", { description, fatal: false });
  } catch {
    /* gtag unavailable */
  }
  try {
    vercelTrack("client_error", { source, message: message.slice(0, 120) });
  } catch {
    /* analytics unavailable */
  }
}
