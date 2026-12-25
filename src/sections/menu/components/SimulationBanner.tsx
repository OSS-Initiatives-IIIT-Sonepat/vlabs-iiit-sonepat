"use client";

import { IconArrowUpRight, IconX } from "@tabler/icons-react";
import { useTranslations } from "next-intl";
import { type CSSProperties, useSyncExternalStore } from "react";

import { SITE_URLS } from "@/platform/site-urls";

const DISMISSED_KEY = "vlabs-simulation-banner-dismissed";

/* Also held in memory, so closing still works when storage is blocked. */
let dismissedInMemory = false;
const listeners = new Set<() => void>();

const subscribe = (listener: () => void): (() => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

const isDismissed = (): boolean => {
  if (dismissedInMemory) return true;
  try {
    return localStorage.getItem(DISMISSED_KEY) !== null;
  } catch {
    return false;
  }
};

const dismiss = (): void => {
  dismissedInMemory = true;
  try {
    localStorage.setItem(DISMISSED_KEY, "1");
  } catch {
    // Storage is unavailable: the banner stays closed until the next reload.
  }
  listeners.forEach((listener) => listener());
};

/* Rows of dashes, each with its own rhythm: the hero's campus drawing in small. */
const DASH_ROWS = [
  { y: 5, dash: 26, gap: 10 },
  { y: 12, dash: 9, gap: 6 },
  { y: 19, dash: 40, gap: 14 },
  { y: 26, dash: 14, gap: 8 },
  { y: 33, dash: 22, gap: 18 },
];
const DASHES: CSSProperties = {
  backgroundImage: DASH_ROWS.map(
    ({ dash, gap }) =>
      `repeating-linear-gradient(90deg, currentColor 0 ${dash}px, transparent ${dash}px ${dash + gap}px)`,
  ).join(", "),
  backgroundPosition: DASH_ROWS.map(({ y }) => `0 ${y}px`).join(", "),
  backgroundRepeat: "no-repeat",
  backgroundSize: "100% 2px",
};

function Dashes({ side }: { side: "left" | "right" }) {
  return (
    <span
      aria-hidden
      className={`pointer-events-none absolute inset-y-0 hidden w-[18%] opacity-35 md:block ${
        side === "left" ? "left-0" : "right-0 -scale-x-100"
      }`}
      style={{
        ...DASHES,
        maskImage: "linear-gradient(to right, black, transparent)",
      }}
    />
  );
}

export function SimulationBanner() {
  const t = useTranslations("menu.simulationBanner");
  const dismissed = useSyncExternalStore(subscribe, isDismissed, () => false);

  if (dismissed) return null;

  return (
    <aside
      aria-label={t("label")}
      className="relative flex h-10 w-full items-center justify-center overflow-hidden bg-[var(--color-blue)] px-11 text-white"
    >
      <Dashes side="left" />
      <Dashes side="right" />
      <a
        className="group relative flex h-full min-w-0 items-center gap-2 font-sans text-[13px] leading-none text-white no-underline focus-visible:outline-1 focus-visible:-outline-offset-4 focus-visible:outline-white sm:text-[14px]"
        href={SITE_URLS.simulation}
        rel="noopener noreferrer"
        target="_blank"
      >
        <span className="hidden shrink-0 rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold leading-normal text-[color:var(--color-blue)] sm:block">
          {t("tag")}
        </span>
        <span className="truncate font-medium leading-normal">
          {t("message")}
        </span>
        <span className="hidden truncate leading-normal text-white/85 lg:block">
          {t("detail")}
        </span>
        <span className="flex shrink-0 items-center gap-0.5 font-medium underline decoration-white/50 underline-offset-4 transition-colors group-hover:decoration-white">
          {t("visit")}
          <IconArrowUpRight
            aria-hidden
            className="transition-transform group-hover:-translate-y-px group-hover:translate-x-px"
            size={15}
            stroke={1.8}
          />
        </span>
      </a>
      <button
        aria-label={t("close")}
        className="absolute right-1 top-1 grid h-8 w-8 cursor-pointer place-items-center rounded-full border-0 bg-transparent text-white/75 transition-colors hover:bg-white/15 hover:text-white focus-visible:outline-1 focus-visible:outline-white sm:right-3"
        onClick={dismiss}
        type="button"
      >
        <IconX aria-hidden size={15} stroke={1.8} />
      </button>
    </aside>
  );
}
