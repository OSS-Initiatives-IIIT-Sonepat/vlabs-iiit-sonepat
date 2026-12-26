"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { Body } from "@/ui";
import { Container } from "@/ui/Container";

import { CardShape } from "../three-cards/CardShape";
import { AnatomyFigure } from "./anatomy/AnatomyFigure";
import { figureFor } from "./anatomy/figures";
import { CircuitModel } from "./CircuitModel";
import { type ExploreExperiment } from "./explore.data";

// ── Component ─────────────────────────────────────────────────────────────
type Props = { featured: ExploreExperiment & { category: string } };

export function ExploreHero({ featured }: Props) {
  const t = useTranslations("explore.hero");
  const router = useRouter();
  // The cover's machine runs while the pointer is over it or it has focus.
  const [active, setActive] = useState(false);
  const figure = figureFor(featured.id);

  return (
    <section className="pt-[calc(var(--spacing-base)*14)] pb-[calc(var(--spacing-base)*10)]">
      <Container>
        <div
          className={[
            "grid items-stretch gap-[calc(var(--spacing-base)*10)] grid-cols-1",
            "min-[921px]:gap-[calc(var(--spacing-base)*14)] min-[921px]:grid-cols-[1fr_420px]",
          ].join(" ")}
        >
          {/* Left: heading flush-top, rules + body flush-bottom */}
          <div className="flex flex-col justify-between">
            <div>
              <h1
                className={[
                  "text-[var(--ink)]",
                  "font-[family-name:var(--font-inria),serif]",
                  "text-[clamp(1.75rem,1.1rem+2.8vw,2.75rem)]",
                  "font-light tracking-[-0.07em] leading-[1.15] max-w-[22ch]",
                ].join(" ")}
              >
                {t("title")}
              </h1>
            </div>

            <div className="flex flex-col">
              <div
                className="border-t border-dashed border-[var(--divider)] h-0 w-full"
                aria-hidden
              />
              <div className="py-[calc(var(--spacing-base)*5)] max-w-[52ch]">
                <Body size="sm" muted>
                  {t("description")}
                </Body>
              </div>
              <div
                className="border-t border-dashed border-[var(--divider)] h-0 w-full"
                aria-hidden
              />
            </div>
          </div>

          {/* Right: featured card — larger, with 3D bleeding to bottom */}
          <div className="relative flex flex-col gap-[calc(var(--spacing-base)*3)] isolate overflow-hidden p-[calc(var(--spacing-base)*4)] pb-0 pt-[calc(var(--spacing-base)*4)]">
            <CardShape />
            <button
              type="button"
              className={[
                "native-button-reset box-border flex flex-col gap-[calc(var(--spacing-base)*3)] text-left w-full cursor-pointer",
                "focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--color-blue)] focus-visible:outline-offset-2 focus-visible:rounded-[4px]",
              ].join(" ")}
              onClick={() => router.push(featured.labRoute)}
              onPointerEnter={() => setActive(true)}
              onPointerLeave={() => setActive(false)}
              onFocus={() => setActive(true)}
              onBlur={() => setActive(false)}
              aria-label={`${t("try")} ${featured.title}`}
            >
              <p className="text-[var(--ink)] font-[family-name:var(--font-sans),sans-serif] text-[0.9rem] font-medium leading-[1.3] m-0">
                {t("try")} {featured.title}
              </p>
              {figure && (
                <AnatomyFigure def={figure} fig="Fig 1.1" active={active} />
              )}
            </button>
            <div
              className="border-t border-dotted border-[var(--divider)] h-0 w-full"
              aria-hidden
            />
            <p className="text-[var(--ink-muted)] font-[family-name:var(--font-sans),sans-serif] text-[0.8125rem] leading-[1.85] m-0">
              {featured.description}
            </p>
            <div className="flex-1 h-[260px] -mx-[calc(var(--spacing-base)*4)] overflow-hidden">
              <CircuitModel circuitId={featured.circuitId} />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
