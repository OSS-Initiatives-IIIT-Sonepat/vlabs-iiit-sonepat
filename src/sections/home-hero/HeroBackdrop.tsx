"use client";

import { useState } from "react";

import { useAfterLoad } from "@/platform/visuals/engine/use-after-load";
import { HalftoneImageBackdrop } from "@/platform/visuals/rigs/HalftoneImageBackdrop";

import { HERO_BACKDROP } from "./hero-backdrop-config";

export function HeroBackdrop() {
  const [isReady, setIsReady] = useState(false);
  const isAfterLoad = useAfterLoad();

  return (
    <div
      className={`pointer-events-none absolute -inset-[40px] h-[calc(100%+80px)] w-[calc(100%+80px)] transition-opacity duration-[600ms] ease-in-out ${
        isReady ? "opacity-100" : "opacity-0"
      }`}
      aria-hidden
      data-illustration="hero-campus"
    >
      {isAfterLoad && (
        <HalftoneImageBackdrop
          imageUrl={HERO_BACKDROP.imageUrl}
          loading="eager"
          onFirstFrame={() => setIsReady(true)}
          priority
          settings={HERO_BACKDROP.settings}
        />
      )}
    </div>
  );
}
