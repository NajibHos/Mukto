"use client";

import { useEffect } from "react";

export default function RegisterSW() {
  // Register service worker for offline support
    useEffect(() => {

      // Only register the service worker in production and if the browser supports it
      if (
        process.env.NODE_ENV !== "production" ||
        !("serviceWorker" in navigator)
      )
        return;

        // Register the service worker and cache the main pages and assets
      navigator.serviceWorker
        .register("/sw.js")
        .then(() => navigator.serviceWorker.ready)
        .then(() => {
          const urls = performance
            .getEntriesByType("resource")
            .map((r) => r.name)
            .filter((u) => u.includes("/_next/static"));
          return caches.open("mukto-v1").then((c) => c.addAll(urls));
        })
        .catch(() => {});
      navigator.storage?.persist?.();

    }, []);

    return null;
}