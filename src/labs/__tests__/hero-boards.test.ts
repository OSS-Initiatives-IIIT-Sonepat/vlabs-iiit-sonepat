import { existsSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { ALL_CIRCUITS } from "@/labs/circuits/index";

import { HERO_BOARDS } from "@/sections/home-hero/hero-preview/hero-boards";
import { HERO_CIRCUITS } from "@/sections/home-hero/hero-preview/hero-circuits";

describe("hero boards", () => {
  it.each(HERO_BOARDS)("$id matches the lab catalogue", (board) => {
    const circuit = ALL_CIRCUITS.find((item) => item.id === board.id);
    expect(HERO_CIRCUITS[board.id]).toBe(circuit);
    expect(board.title).toBe(circuit?.title);

    const counts = new Map<string, number>();
    for (const { type } of circuit?.components ?? []) {
      const gate = /^([a-z]+)-(gate|hex|quad)$/.exec(type)?.[1].toUpperCase();
      if (gate) counts.set(gate, (counts.get(gate) ?? 0) + 1);
    }
    const chips = [...counts].map(([gate, n]) => `${n}× ${gate}`);
    expect(board.chips).toBe(chips.join("  ·  "));
  });

  it.each(HERO_BOARDS)("$id has its stills", ({ id }) => {
    expect(existsSync(`public/hero-thumbs/${id}.webp`)).toBe(true);
    expect(existsSync(`public/hero-boards/${id}-wide.webp`)).toBe(true);
    expect(existsSync(`public/hero-boards/${id}-narrow.webp`)).toBe(true);
  });
});
