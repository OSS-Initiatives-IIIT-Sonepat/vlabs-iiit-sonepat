"use client";

// The Arduino's side of a bench lab: the sketch it runs, which the student may
// change and upload again, and the Serial Monitor.

import { useEffect, useRef, useState } from "react";

import { compile } from "@/simulator/sim/arduino/compile";

const BUTTON =
  "h-8 cursor-pointer appearance-none rounded-full border-0 px-4 text-[12.5px] font-medium transition-opacity hover:opacity-85 disabled:cursor-default disabled:opacity-35";

const compiles = (text: string) => {
  try {
    compile(text);
    return true;
  } catch {
    return false; // the scene shows the message; the editor stays open
  }
};

export function ArduinoCard({
  sketch,
  original,
  running,
  output,
  line,
  onUpload,
  onSend,
  onReset,
}: {
  /** What is on the chip now. */
  sketch: string;
  /** What the step uploads. */
  original: string;
  running: boolean;
  output: string;
  /** Line the chip is at, while it runs. */
  line?: number;
  onUpload: (sketch: string) => void;
  onSend: (text: string) => void;
  onReset: () => void;
}) {
  const prints = sketch.includes("Serial.");
  const [tab, setTab] = useState<"sketch" | "serial">("sketch");
  const [draft, setDraft] = useState(sketch);
  const [from, setFrom] = useState(sketch);
  if (from !== sketch) {
    setFrom(sketch);
    setDraft(sketch);
  }
  const changed = draft !== sketch;
  const upload = (text: string) => {
    onUpload(text);
    if (text.includes("Serial.") && compiles(text)) setTab("serial");
  };

  return (
    <div className="flex flex-col gap-2.5">
      <div role="tablist" className="flex items-center gap-1">
        {(["sketch", "serial"] as const).map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={`cursor-pointer appearance-none rounded-full border-0 px-3 py-1.5 text-[12.5px] font-medium transition-colors ${tab === t ? "bg-[var(--ink)] text-white" : "bg-transparent text-[var(--ink-muted)] hover:text-[var(--ink)]"}`}
          >
            {t === "sketch" ? "Sketch" : "Serial Monitor"}
            {t === "serial" && prints && running && tab !== t && (
              <span
                aria-hidden
                className="ml-1.5 inline-block h-1.5 w-1.5 rounded-full bg-[#2563eb] align-middle"
              />
            )}
          </button>
        ))}
      </div>
      {tab === "sketch" ? (
        <>
          <Editor
            value={draft}
            line={running && !changed ? line : undefined}
            onChange={setDraft}
            onUpload={() => upload(draft)}
          />
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!changed}
              onClick={() => upload(draft)}
              className={`${BUTTON} bg-[#2563eb] text-white`}
            >
              Upload
            </button>
            <button
              type="button"
              disabled={!running}
              onClick={onReset}
              className={`${BUTTON} bg-[var(--color-black-10)] text-[var(--ink)]`}
            >
              Reset board
            </button>
            {(changed || sketch !== original) && (
              <button
                type="button"
                onClick={() => {
                  setDraft(original);
                  onUpload(original);
                }}
                className="ml-auto cursor-pointer appearance-none border-0 bg-transparent p-0 text-[12px] text-[var(--ink-muted)] underline underline-offset-2 hover:text-[var(--ink)]"
              >
                Original sketch
              </button>
            )}
          </div>
        </>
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

function Editor({
  value,
  line,
  onChange,
  onUpload,
}: {
  value: string;
  line?: number;
  onChange: (value: string) => void;
  onUpload: () => void;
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
        aria-label="Sketch"
        spellCheck={false}
        autoComplete="off"
        autoCapitalize="none"
        wrap="off"
        onScroll={(e) => setTop(e.currentTarget.scrollTop)}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) onUpload();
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
