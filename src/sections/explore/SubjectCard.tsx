"use client";

import { useState } from "react";

import { Body } from "@/ui";

import { CardShape } from "../three-cards/CardShape";
import { AnatomyFigure } from "./anatomy/AnatomyFigure";
import { figureFor } from "./anatomy/figures";
import { type ExploreSubject } from "./explore.data";

type Props = {
  subject: ExploreSubject;
  onClick: (subject: ExploreSubject) => void;
  /** Figures mount only while this semester is open. */
  showPreview: boolean;
  /** Plate number for the card's figure, e.g. "Fig 2.3". */
  fig: string;
};

export function SubjectCard({ subject, onClick, showPreview, fig }: Props) {
  const figure = figureFor(subject.id);
  // The card's machine runs while the card is hovered or focused.
  const [active, setActive] = useState(false);

  return (
    <button
      className={[
        "native-button-reset box-border",
        "flex h-full flex-col isolate min-w-0 overflow-hidden",
        "p-[calc(var(--spacing-base)*4)] pb-[calc(var(--spacing-base)*3)] pt-[calc(var(--spacing-base)*4)]",
        "relative text-left w-full",
        "cursor-pointer",
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--color-blue)]",
        "focus-visible:outline-offset-2 focus-visible:rounded-[4px]",
      ].join(" ")}
      onClick={() => onClick(subject)}
      onPointerEnter={() => setActive(true)}
      onPointerLeave={() => setActive(false)}
      onFocus={() => setActive(true)}
      onBlur={() => setActive(false)}
      aria-label={`Open ${subject.title} experiments`}
    >
      {/* Tab-notched white card background + border */}
      <CardShape />

      <div className="flex min-h-0 flex-1 flex-col">
        <div className="flex flex-col gap-[calc(var(--spacing-base)*3)] pb-[calc(var(--spacing-base)*3)]">
          <h3
            className="line-clamp-1 font-[family-name:var(--font-sans),sans-serif] font-medium text-[var(--ink)]"
            style={{
              fontSize: "clamp(1.125rem, 0.9372rem + 0.7519vw, 1.375rem)",
              lineHeight: "clamp(1.5rem, 1.3122rem + 0.7519vw, 1.75rem)",
            }}
          >
            {subject.title}
          </h3>
          <div
            className="border-t border-dotted border-[var(--divider)] h-0 w-full"
            aria-hidden
          />
          <div title={subject.description}>
            <Body size="sm" muted className="line-clamp-2 min-h-[3.1em]">
              {subject.description}
            </Body>
          </div>
        </div>

        {showPreview && figure && (
          <div className="mt-auto shrink-0">
            <AnatomyFigure def={figure} fig={fig} active={active} />
          </div>
        )}
      </div>
    </button>
  );
}
