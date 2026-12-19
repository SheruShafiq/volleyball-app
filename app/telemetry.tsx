"use client";

import { useEffect } from "react";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { GoogleAnalytics } from "@next/third-parties/google";
import { trackError } from "@/lib/analytics";

const GA_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

function ErrorReporter() {
  useEffect(() => {
    const onError = (e: ErrorEvent) => trackError(e.error ?? e.message, "window");
    const onRejection = (e: PromiseRejectionEvent) =>
      trackError(e.reason, "promise");
    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onRejection);
    return () => {
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onRejection);
    };
  }, []);
  return null;
}

/** Vercel Web Analytics, Speed Insights, Google Analytics (if configured) and error reporting. */
export default function Telemetry() {
  return (
    <>
      <Analytics />
      <SpeedInsights />
      {GA_ID ? <GoogleAnalytics gaId={GA_ID} /> : null}
      <ErrorReporter />
    </>
  );
}
