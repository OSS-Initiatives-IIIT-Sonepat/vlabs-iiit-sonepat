"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

import { useAfterLoad } from "@/platform/visuals/engine/use-after-load";
import { observeElementVisibility } from "@/platform/visuals/engine/observe-element-visibility";

import { type EceComponentViewerProps } from "./EceComponentViewer";
export type { EceComponentKind } from "./EceComponentViewer";

const EceComponentViewer = dynamic(
  () => import("./EceComponentViewer").then((m) => m.EceComponentViewer),
  { ssr: false },
);

/** Each viewer is a WebGL context, so it starts just before it scrolls in. */
const ROOT_MARGIN = "300px 0px";

export function EceViewer(props: EceComponentViewerProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [isNear, setIsNear] = useState(false);
  const isAfterLoad = useAfterLoad();

  useEffect(() => {
    if (isNear) return; // it stays once made; remaking contexts is dearer
    return observeElementVisibility(rootRef.current!, setIsNear, {
      rootMargin: ROOT_MARGIN,
    });
  }, [isNear]);

  return (
    <div
      ref={rootRef}
      className="h-full w-full"
      style={{ background: props.background }}
    >
      {isNear && isAfterLoad && <EceComponentViewer {...props} />}
    </div>
  );
}
