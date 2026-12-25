"use client";

// The finished circuit of a lab as a 3D picture to look at and turn around.
// Nothing is simulated here, so the input switch box stays off the table.

import { useEffect, useRef } from "react";

import { type Circuit } from "@/labs/types";
import { BreadboardScene } from "@/simulator/three/scene";

import { INPUTS } from "./complete";
import { stepLayout } from "./to-layout";

/** Straight on and close, so the chips are large and the wires stay apart. */
const VIEW = { from: { x: 0, y: 40, z: 36 }, maxZ: 13, zoom: 1.32 };

function pictureOf(circuit: Circuit) {
  const layout = stepLayout(circuit, circuit.steps.length - 1);
  const onPanel = (end: string) => end.startsWith(`${INPUTS}:`);
  return {
    ...layout,
    components: layout.components.filter((c) => c.id !== INPUTS),
    wires: layout.wires.filter((w) => !onPanel(w.from) && !onPanel(w.to)),
  };
}

/** The scene draws on the frame after its layout; one more puts it on screen. */
const FRAMES_TO_SHOW = 3;

export function BenchStill({
  circuit,
  onReady,
}: {
  circuit: Circuit;
  /** The first picture is on screen. */
  onReady?: () => void;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<BreadboardScene | null>(null);

  useEffect(() => {
    const scene = new BreadboardScene();
    scene.setViewOnly(true);
    scene.setRenderMode("performance");
    scene.setHomeView(VIEW);
    scene.setPhotoLook(true, false); // its shadows, without the reflections
    const host = hostRef.current!;
    scene.mount(host);
    sceneRef.current = scene;
    // The page scrolls here: the wheel and a swipe are the page's.
    const leave = (e: Event) => e.stopPropagation();
    const kinds = ["wheel", "touchstart", "touchmove"];
    const options = { capture: true, passive: true };
    for (const kind of kinds) host.addEventListener(kind, leave, options);
    return () => {
      for (const kind of kinds) host.removeEventListener(kind, leave, options);
      sceneRef.current = null;
      scene.dispose();
    };
  }, []);

  useEffect(() => {
    const picture = pictureOf(circuit);
    sceneRef.current?.setHomeLayout(picture);
    sceneRef.current?.setLayout(picture);
  }, [circuit]);

  const onReadyRef = useRef(onReady);
  useEffect(() => {
    onReadyRef.current = onReady;
  });
  useEffect(() => {
    let left = FRAMES_TO_SHOW;
    let frame = requestAnimationFrame(function tick() {
      left -= 1;
      if (left > 0) frame = requestAnimationFrame(tick);
      else onReadyRef.current?.();
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <div ref={hostRef} className="h-full w-full [&_canvas]:!touch-pan-y" />
  );
}
