// What is wrong with a bench lab, in words. Used by the tests and by
// scripts/check-bench-lab.ts; never part of a page.

import { inputHistory } from "@/labs/bench/complete";
import { solve } from "@/labs/bench/solve";
import { placementProblems, stepLayout } from "@/labs/bench/to-layout";
import { resolveSchematicRef } from "@/labs/lab-interaction";
import { lintSchematic } from "@/labs/schematics/lint";
import { validateLayout } from "@/simulator/model/validate";

import { compare } from "../__tests__/helpers/netlist";
import { type BenchLab } from "./bench-lab";

export function readingsAt(lab: BenchLab, stepIndex: number) {
  const { run = 0.4, hand } = lab.circuit.bench!.steps[stepIndex];
  const t = solve(
    stepLayout(lab.circuit, stepIndex, hand),
    inputHistory(lab.circuit, stepIndex),
    run,
  );
  return {
    printed: t.components.uno?.serial ?? "",
    /** Segments of a 7-segment display that are on. */
    segments: Object.values(t.components).flatMap((c) =>
      Object.entries(c.segments ?? {}).flatMap(([name, on]) =>
        on ? [name.toLowerCase()] : [],
      ),
    ),
    // an ohmmeter is its own source: without a supply that is only a warning
    errors: t.issues.filter((i) => i.level === "error").map((i) => i.message),
    readings: Object.fromEntries(
      Object.entries(t.components).flatMap(([id, c]) =>
        c.trace
          ? [
              [id, c.trace.vpp] as const,
              [`${id}.frequency`, c.trace.frequency ?? 0] as const,
              [`${id}.mean`, c.trace.mean] as const,
              [`${id}.min`, c.trace.min] as const,
              [`${id}.max`, c.trace.max] as const,
            ]
          : c.reading
            ? [[id, c.reading.value] as const]
            : c.board
              ? Object.entries(c.pinVoltages).map(
                  ([pin, v]) => [`${id}.${pin}`, v] as const,
                )
              : c.ledBrightness !== undefined
                ? [[id, c.ledBrightness] as const]
                : [],
      ),
    ),
  };
}

export function problemsOf(lab: BenchLab): string[] {
  const { circuit } = lab;
  const out = [...placementProblems(circuit)];
  const known = new Set(circuit.components.map((c) => c.id));
  for (const s of [
    circuit.bench!.parts ?? {},
    ...circuit.bench!.steps.map((x) => x.set ?? {}),
  ])
    for (const id of Object.keys(s))
      if (!known.has(id)) out.push(`settings for unknown part ${id}`);

  lab.drawings.forEach((drawing, i) => {
    const chips = drawing.elements.filter((el) => el.type === "chip");
    for (const issue of lintSchematic(drawing))
      if (
        issue.severity !== "info" &&
        // the line of an input switch leaves on one side; the nets check it
        !(
          issue.code === "UNCONNECTED_PIN" && / of in_\w+ /.test(issue.message)
        ) &&
        // a half-built circuit has loose ends; a measured one must not,
        // but for the pins of an IC that wait for a later step
        !(
          issue.code === "UNCONNECTED_PIN" &&
          i > 0 &&
          (!circuit.bench!.steps[i - 1].read ||
            chips.some((c) => issue.message.includes(`of ${c.id} `)))
        )
      )
        out.push(
          `drawing ${i || "of the theory"}: ${issue.code} ${issue.message}`,
        );
  });

  circuit.steps.forEach((step, i) => {
    const at = `step ${i + 1}`;
    for (const id of step.show)
      if (!known.has(id)) out.push(`${at}: shows unknown part ${id}`);
    if (step.highlight && !step.show.includes(step.highlight))
      out.push(`${at}: highlights ${step.highlight}, which is not shown`);
    const layout = stepLayout(circuit, i);
    out.push(
      ...(validateLayout(layout).errors ?? []).map((e) => `${at}: ${e}`),
    );
    const drawn = new Set(
      [...layout.components, ...layout.wires].map((x) => x.id),
    );
    for (const id of step.show)
      if (id !== "bb" && !drawn.has(id))
        out.push(`${at}: ${id} is missing on the bench`);
    const visible = new Set(step.show);
    const { wrong, onlyDrawn, notDrawn } = compare(
      lab.drawings[i + 1],
      layout,
      (el) =>
        resolveSchematicRef(
          el,
          circuit.components,
          visible,
          circuit.bench!.symbols,
        ),
    );
    out.push(...wrong.map((w) => `${at}: ${w}`));
    out.push(...onlyDrawn.map((w) => `${at}: ${w} is drawn but not shown`));
    out.push(
      ...notDrawn
        // the switches are drawn as terminals, an IC's supply not at all
        .filter((id) => id !== "inputs" && !lab.undrawn.includes(id))
        .map((w) => `${at}: ${w} is not drawn`),
    );

    const expected = Object.entries(lab.expect[i]);
    if (!circuit.bench!.steps[i].read) return;
    const { errors, readings, printed, segments } = readingsAt(lab, i);
    const prints = lab.prints[i];
    if (prints !== undefined && !printed.endsWith(`${prints}\n`))
      out.push(
        `${at}: prints ${JSON.stringify(printed.slice(-60))}, the text says ${JSON.stringify(prints)}`,
      );
    const lit = [
      ...layout.components
        .filter((c) => c.type === "led" && readings[c.id] > 0.05)
        .map((c) => c.id.replace("led_", "")),
      ...segments,
    ];
    const words = (s: string) => s.split(" ").filter(Boolean).sort().join(" ");
    if (lab.lit[i] !== undefined && words(lab.lit[i]) !== words(lit.join(" ")))
      out.push(
        `${at}: lamps on: "${lit.join(" ")}", the text says "${lab.lit[i]}"`,
      );
    out.push(...errors.map((e) => `${at}: ${e}`));
    for (const [id, [value, tolerance]] of expected) {
      const got = readings[id];
      if (got === undefined || !(Math.abs(got - value) <= tolerance))
        out.push(
          `${at}: ${id} reads ${got?.toPrecision(5)}, the text says ${value}`,
        );
    }
  });
  return out;
}
