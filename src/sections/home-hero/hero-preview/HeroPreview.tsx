"use client";

import dynamic from "next/dynamic";
import { useState } from "react";

import { HERO_BOARDS, type HeroBoardId } from "./hero-boards";

const loadLiveBoard = () => import("./HeroLiveBoard");
const HeroLiveBoard = dynamic(
  () => loadLiveBoard().then((m) => m.HeroLiveBoard),
  { ssr: false },
);
const warmLiveBoard = () => void loadLiveBoard().catch(() => {});

// ── Sidebar still of the 3D breadboard ─────────────────────────────────
function BreadboardThumb({ id }: { id: HeroBoardId }) {
  return (
    // Static photograph of the 3D board, cropped so the board fills the
    // row. A live canvas here would mean one WebGL context per row.
    <span className="block h-[48px] w-full overflow-hidden rounded-[3px] bg-[#eceae6]">
      <img
        alt=""
        className="h-full w-full object-cover"
        decoding="async"
        src={`/hero-thumbs/${id}.webp`}
      />
    </span>
  );
}

/** The same view as the 3D board, so the page shows it without waiting for it. */
function BoardStill({ id, title }: { id: HeroBoardId; title: string }) {
  return (
    <picture>
      <source
        media="(max-width: 767px)"
        srcSet={`/hero-boards/${id}-narrow.webp`}
      />
      <img
        alt={title}
        className="absolute inset-0 h-full w-full object-cover"
        draggable={false}
        fetchPriority="high"
        src={`/hero-boards/${id}-wide.webp`}
      />
    </picture>
  );
}

export function HeroPreview() {
  const [activeId, setActiveId] = useState<HeroBoardId>(HERO_BOARDS[0].id);
  const active =
    HERO_BOARDS.find((board) => board.id === activeId) ?? HERO_BOARDS[0];

  // The still is the hero. A press on it (or a drag) starts the 3D engine, whose
  // first shader compile holds the page: a passing pointer only downloads it.
  const [isLive, setIsLive] = useState(false);
  const [isLiveReady, setIsLiveReady] = useState(false);

  return (
    <div className="grid h-[420px] w-full grid-cols-[116px_1px_1fr] overflow-hidden rounded-[20px] border-[1.5px] border-[#e8e4e0] bg-white shadow-[0_40px_100px_rgba(0,0,0,0.12),inset_0_0_0_1px_rgba(0,0,0,0.04)]">
      <div className="flex flex-col gap-1 overflow-y-auto bg-[#faf9f7] px-2 py-2.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {HERO_BOARDS.map((board) => {
          const isActive = board.id === activeId;
          return (
            <button
              key={board.id}
              className={`flex w-full cursor-pointer flex-col gap-1 rounded-[7px] border px-1.5 pb-1.5 pt-[5px] transition-[background,border-color] duration-[120ms] ${
                isActive
                  ? "border-[rgba(0,0,0,0.14)] bg-[rgba(0,0,0,0.06)]"
                  : "border-[rgba(0,0,0,0.06)] bg-[rgba(0,0,0,0.02)] hover:border-[rgba(0,0,0,0.10)] hover:bg-[rgba(0,0,0,0.05)]"
              }`}
              onClick={() => setActiveId(board.id)}
              title={board.title}
            >
              <BreadboardThumb id={board.id} />
              <span
                className={`truncate font-[-apple-system,BlinkMacSystemFont,sans-serif] text-[9.5px] font-medium leading-none transition-colors duration-[120ms] ${
                  isActive ? "text-[#1a1816]" : "text-[#9a9694]"
                }`}
              >
                {board.title}
              </span>
            </button>
          );
        })}
      </div>

      <div className="w-px shrink-0 bg-[linear-gradient(to_bottom,transparent,#e8e4e0_15%,#e8e4e0_85%,transparent)]" />

      <div className="relative flex min-h-0 min-w-0 flex-col overflow-hidden bg-[#f7f6f3]">
        <div
          className="relative min-h-0 flex-1 cursor-grab"
          onClick={() => setIsLive(true)}
          onPointerEnter={warmLiveBoard}
        >
          <BoardStill id={active.id} title={active.title} />
          {isLive && (
            <div
              className={`absolute inset-0 transition-opacity duration-200 ${
                isLiveReady ? "opacity-100" : "opacity-0"
              }`}
            >
              <HeroLiveBoard
                id={active.id}
                onReady={() => setIsLiveReady(true)}
              />
            </div>
          )}
        </div>
        <div className="pointer-events-none absolute bottom-3 left-3 rounded-[10px] bg-white/95 px-3.5 py-2.5 shadow-[0_2px_12px_rgba(0,0,0,0.10)]">
          <p className="m-0 font-[-apple-system,BlinkMacSystemFont,sans-serif] text-[10px] font-semibold uppercase tracking-[0.10em] text-[#1a1816]">
            {active.title}
          </p>
          <p className="mb-0 mt-[3px] font-[-apple-system,BlinkMacSystemFont,sans-serif] text-[10px] text-[#6a6460] empty:hidden">
            {active.chips}
          </p>
        </div>
      </div>
    </div>
  );
}
