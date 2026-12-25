"use client";

import { IconX } from "@tabler/icons-react";
import { useTranslations } from "next-intl";
import { useSyncExternalStore } from "react";

import { SITE_URLS } from "@/platform/site-urls";
import { Button, Container, IconButton } from "@/ui";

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

export function SimulationBanner() {
  const t = useTranslations("menu.simulationBanner");
  const dismissed = useSyncExternalStore(subscribe, isDismissed, () => false);

  if (dismissed) return null;

  return (
    <aside
      aria-label={t("label")}
      className="relative z-[80] w-full bg-[var(--surface)] text-[color:var(--ink)]"
      data-scheme="dark"
    >
      <Container>
        <div className="flex min-h-[48px] items-center gap-3 py-2">
          <div className="flex flex-1 items-center justify-between gap-3 sm:justify-center sm:gap-5">
            <p className="m-0 font-sans text-[14px] leading-[1.4]">
              {t("message")}
            </p>
            <div className="shrink-0">
              <Button
                href={SITE_URLS.simulation}
                label={t("visit")}
                size="small"
              />
            </div>
          </div>
          <div className="shrink-0">
            <IconButton ariaLabel={t("close")} onClick={dismiss} sizePx={32}>
              <IconX size={16} stroke={1.6} />
            </IconButton>
          </div>
        </div>
      </Container>
    </aside>
  );
}
