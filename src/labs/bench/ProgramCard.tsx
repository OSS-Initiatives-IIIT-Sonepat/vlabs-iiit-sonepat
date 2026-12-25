"use client";

// The program side of a bench lab: the text a board or chip runs, which the
// student may change and load again, and what comes out of it: the Serial
// Monitor of a board, or the registers of a bare chip.

import { useEffect, useRef, useState } from "react";

import { compile } from "@/simulator/sim/arduino/compile";

import { type Runner } from "./programs";

const BUTTON =
  "h-8 cursor-pointer appearance-none rounded-full border-0 px-4 text-[12.5px] font-medium transition-opacity hover:opacity-85 disabled:cursor-default disabled:opacity-35";

const compiles = (text: string, { target }: Runner) => {
  try {
    compile(text, target);
    return true;
  } catch {
    return false; // the scene shows the message; the editor stays open
  }
};

export function ProgramCard({
  runner,
  program,
  original,
  running,
  output,
  registers,
  line,
  onLoad,
  onSend,
  onReset,
}: {
  runner: Runner;
  /** What is on the chip now. */
  program: string;
  /** What the step loads. */
  original: string;
  running: boolean;
  output: string;
  registers?: Record<string, number>;
  /** Line the chip is at, while it runs. */
  line?: number;
  onLoad: (program: string) => void;
  onSend: (text: string) => void;
  onReset: () => void;
}) {
  const { serial } = runner;
  const names = serial
    ? { program: "Sketch", output: "Serial Monitor", load: "Upload" }
    : { program: "Program", output: "Registers", load: "Program chip" };
  const prints = serial && program.includes("Serial.");
  const [tab, setTab] = useState<"program" | "output">("program");
  const [draft, setDraft] = useState(program);
  const [from, setFrom] = useState(program);
  if (from !== program) {
    setFrom(program);
    setDraft(program);
  }
  const changed = draft !== program;
  const load = (text: string) => {
    onLoad(text);
    if (serial && text.includes("Serial.") && compiles(text, runner))
      setTab("output");
  };

  return (
    <div className="flex flex-col gap-2.5">
      <div role="tablist" className="flex items-center gap-1">
        {(["program", "output"] as const).map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={`cursor-pointer appearance-none rounded-full border-0 px-3 py-1.5 text-[12.5px] font-medium transition-colors ${tab === t ? "bg-[var(--ink)] text-white" : "bg-transparent text-[var(--ink-muted)] hover:text-[var(--ink)]"}`}
          >
            {names[t]}
            {t === "output" && prints && running && tab !== t && (
              <span
                aria-hidden
                className="ml-1.5 inline-block h-1.5 w-1.5 rounded-full bg-[#2563eb] align-middle"
              />
            )}
          </button>
        ))}
      </div>
      {tab === "program" ? (
        <>
          <Editor
            value={draft}
            line={running && !changed ? line : undefined}
            onChange={setDraft}
            label={names.program}
            onLoad={() => load(draft)}
          />
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!changed}
              onClick={() => load(draft)}
              className={`${BUTTON} bg-[#2563eb] text-white`}
            >
              {names.load}
            </button>
            <button
              type="button"
              disabled={!running}
              onClick={onReset}
              className={`${BUTTON} bg-[var(--color-black-10)] text-[var(--ink)]`}
            >
              {serial ? "Reset board" : "Reset chip"}
            </button>
            {(changed || program !== original) && (
              <button
                type="button"
                onClick={() => {
                  setDraft(original);
                  onLoad(original);
                }}
                className="ml-auto cursor-pointer appearance-none border-0 bg-transparent p-0 text-[12px] text-[var(--ink-muted)] underline underline-offset-2 hover:text-[var(--ink)]"
              >
                Original {names.program.toLowerCase()}
              </button>
            )}
          </div>
        </>
      ) : !serial ? (
        <Registers program={program} values={running ? registers : undefined} />
      ) : (
        <Monitor
          output={output}
          hint={
            running
              ? prints
                ? "Waiting for the first line…"
                : "This sketch prints nothing."
              : "Press Play to run the sketch."
          }
          disabled={!running}
          onSend={onSend}
        />
      )}
    </div>
  );
}

const LINE = 18;

/** The registers the program names, as a debugger shows them. */
function Registers({
  program,
  values,
}: {
  program: string;
  values?: Record<string, number>;
}) {
  const text = program.replace(/\/\/.*|\/\*[^]*?\*\//g, "");
  const named = Object.entries(values ?? {}).filter(([name]) =>
    new RegExp(`\\b${name}(bits)?\\b`).test(text),
  );
  if (!named.length)
    return (
      <p className="m-0 rounded-[8px] border border-[var(--color-black-10)] bg-[#fafbfc] px-3 py-3 text-[12.5px] text-[var(--ink-muted)]">
        {values
          ? "This program uses no register."
          : "Press Play to see the registers of the chip."}
      </p>
    );
  return (
    <table className="w-full border-collapse font-mono text-[12px] tabular-nums">
      <thead>
        <tr className="text-left text-[11px] text-[var(--ink-muted)]">
          {["Register", "Binary", "Hex", "Decimal"].map((h, i) => (
            <th
              key={h}
              scope="col"
              className={`pb-1 font-sans font-normal ${i === 3 ? "text-right" : ""}`}
            >
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {named.map(([name, v]) => (
          <tr key={name} className="border-t border-[var(--color-black-10)]">
            <td className="py-1.5 text-[var(--ink)]">{name}</td>
            <td className="py-1.5">
              {v > 255
                ? "–"
                : v
                    .toString(2)
                    .padStart(8, "0")
                    .replace(/(....)/, "$1 ")}
            </td>
            <td className="py-1.5">
              0x{v.toString(16).toUpperCase().padStart(2, "0")}
            </td>
            <td className="py-1.5 text-right">{v}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Editor({
  value,
  label,
  line,
  onChange,
  onLoad,
}: {
  value: string;
  label: string;
  line?: number;
  onChange: (value: string) => void;
  onLoad: () => void;
}) {
  const [top, setTop] = useState(0);
  const lines = value.split("\n").length;
  return (
    <div
      className="relative overflow-hidden rounded-[8px] border border-[var(--color-black-10)] bg-[#fafbfc] font-mono text-[12px]"
      style={{ lineHeight: `${LINE}px` }}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute top-2 left-0 w-8 pr-2 text-right text-[#9aa1ab] select-none"
        style={{ transform: `translateY(${-top}px)` }}
      >
        {Array.from({ length: lines }, (_, i) => (
          <div
            key={i}
            className={
              line === i + 1 ? "bg-[#2563eb]/15 text-[#2563eb]" : undefined
            }
          >
            {i + 1}
          </div>
        ))}
      </div>
      <textarea
        value={value}
        aria-label={label}
        spellCheck={false}
        autoComplete="off"
        autoCapitalize="none"
        wrap="off"
        onScroll={(e) => setTop(e.currentTarget.scrollTop)}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) onLoad();
          e.stopPropagation();
        }}
        className="block w-full resize-none border-0 bg-transparent py-2 pr-3 pl-10 text-[var(--ink)] outline-none focus-visible:shadow-[inset_0_0_0_2px_#2563eb]"
        style={{
          font: "inherit",
          lineHeight: `${LINE}px`,
          height: Math.min(Math.max(lines, 5), 13) * LINE + 18,
        }}
      />
    </div>
  );
}

function Monitor({
  output,
  hint,
  disabled,
  onSend,
}: {
  output: string;
  hint: string;
  disabled: boolean;
  onSend: (text: string) => void;
}) {
  const screen = useRef<HTMLPreElement>(null);
  const [text, setText] = useState("");
  useEffect(() => {
    const el = screen.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [output]);
  return (
    <>
      <pre
        ref={screen}
        className="m-0 h-[170px] overflow-auto rounded-[8px] bg-[#16181f] px-3 py-2 font-mono text-[12px] leading-[18px] whitespace-pre-wrap text-[#e6e8ee]"
      >
        {output || <span className="text-[#8b92a0]">{hint}</span>}
      </pre>
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (text) onSend(text);
          setText("");
        }}
      >
        <input
          value={text}
          disabled={disabled}
          placeholder="Send to the board"
          aria-label="Send to the board"
          autoComplete="off"
          onChange={(e) => setText(e.target.value)}
          className="h-8 min-w-0 flex-1 rounded-full border border-[var(--color-black-10)] bg-white px-3 font-mono text-[12px] text-[var(--ink)]"
        />
        <button
          type="submit"
          disabled={disabled || !text}
          className={`${BUTTON} bg-[#2563eb] text-white`}
        >
          Send
        </button>
      </form>
    </>
  );
}

/** A push-button to hold with the mouse, a finger or the space bar. */
export function HoldButton({
  label,
  pressed,
  onPress,
}: {
  label: string;
  pressed: boolean;
  onPress: (pressed: boolean) => void;
}) {
  const release = () => pressed && onPress(false);
  const isKey = (key: string) => key === " " || key === "Enter";
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        onPress(true);
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onKeyDown={(e) => {
        if (isKey(e.key) && !e.repeat) onPress(true);
      }}
      onKeyUp={(e) => {
        if (isKey(e.key)) release();
      }}
      onBlur={release}
      className={`flex h-11 cursor-pointer touch-none appearance-none items-center justify-center rounded-full border-0 px-5 text-[13px] font-medium text-white transition-[background-color,transform] select-none ${pressed ? "scale-95 bg-[#1d4ed8]" : "bg-[#2563eb]"}`}
    >
      {pressed ? `${label}: pressed` : `Hold ${label}`}
    </button>
  );
}
