"use client";

import { BenchStill } from "@/labs/bench/BenchStill";

import { type HeroBoardId } from "./hero-boards";
import { HERO_CIRCUITS } from "./hero-circuits";

/** The 3D board and its circuits: the heavy half of the hero, in one chunk. */
export function HeroLiveBoard({
  id,
  onReady,
}: {
  id: HeroBoardId;
  onReady: () => void;
}) {
  return <BenchStill circuit={HERO_CIRCUITS[id]} onReady={onReady} />;
}
