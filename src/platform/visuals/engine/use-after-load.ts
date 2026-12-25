"use client";

import { useEffect, useState } from "react";

/** Long enough to let the page settle, short enough that nobody waits for it. */
const IDLE_TIMEOUT_MS = 2000;

/**
 * False until the page has loaded and gone quiet. Decorative WebGL waits for
 * it, so shader compiles do not compete with the page's own start.
 */
export function useAfterLoad(): boolean {
  const [isAfterLoad, setIsAfterLoad] = useState(false);

  useEffect(() => {
    let cancelIdle = () => {};
    const whenIdle = () => {
      const done = () => setIsAfterLoad(true);
      // Safari has no requestIdleCallback.
      if (typeof window.requestIdleCallback === "function") {
        const id = window.requestIdleCallback(done, {
          timeout: IDLE_TIMEOUT_MS,
        });
        cancelIdle = () => window.cancelIdleCallback(id);
      } else {
        const id = window.setTimeout(done, 200);
        cancelIdle = () => window.clearTimeout(id);
      }
    };

    if (document.readyState === "complete") whenIdle();
    else window.addEventListener("load", whenIdle, { once: true });
    return () => {
      window.removeEventListener("load", whenIdle);
      cancelIdle();
    };
  }, []);

  return isAfterLoad;
}
