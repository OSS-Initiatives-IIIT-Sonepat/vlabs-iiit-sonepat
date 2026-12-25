"use client";

import katex from "katex";

// ── Reusable KaTeX math renderer ──────────────────────────────────────────
//
// Usage in content strings:
//   Inline:  "The voltage $V_Z = 5.1\,\text{V}$ is constant"
//   Display: "$$I_Z = \frac{V_s - V_Z}{R_S}$$"
//   Bold:    "**important**"
//   Italic:  "*note*"
//   Newline: literal \n in the string
//   Boxed:   "$$\\boxed{V = IR}$$" for the result to remember
//   Code:    "`pinMode(13, OUTPUT)`", or several lines between ``` and ```
//
// Import: import { MathText } from '@/ui/Math'

type Props = { text: string };

/** Formulas and code: pieces that are never cut or read as markdown. */
export const VERBATIM =
  /(```[\s\S]*?```|`[^`\n]+`|\$\$[\s\S]*?\$\$|\$(?:[^$\n])+?\$)/g;

/** The paragraphs of a step: one per line, but code stays in one piece. */
export function paragraphsOf(body: string): string[] {
  return body
    .split(/(```[\s\S]*?```)/g)
    .flatMap((part) => (part.startsWith("```") ? [part] : part.split("\n")))
    .filter((line) => line.trim().length > 0);
}

export function MathText({ text }: Props) {
  const nodes: React.ReactNode[] = [];

  const parts = text.split(VERBATIM);

  parts.forEach((seg, i) => {
    if (!seg) return;

    if (seg.startsWith("```") && seg.endsWith("```") && seg.length > 6) {
      nodes.push(
        <code
          key={i}
          className="my-2 block overflow-x-auto rounded-[8px] bg-[#f4f5f7] px-3 py-2.5 font-mono text-[12px] leading-[1.6] whitespace-pre"
        >
          {seg.slice(3, -3).replace(/^\n|\n$/g, "")}
        </code>,
      );
      return;
    }
    if (seg.startsWith("`") && seg.endsWith("`") && seg.length > 2) {
      nodes.push(
        <code
          key={i}
          className="rounded-[4px] bg-[#f4f5f7] px-1 py-0.5 font-mono text-[0.92em]"
        >
          {seg.slice(1, -1)}
        </code>,
      );
      return;
    }

    if (seg.startsWith("$$") && seg.endsWith("$$") && seg.length > 4) {
      // Display math
      const expr = seg.slice(2, -2).trim();
      try {
        const html = katex.renderToString(expr, {
          displayMode: true,
          throwOnError: false,
        });
        nodes.push(
          <span
            key={i}
            style={{ display: "block", margin: "10px 0", overflowX: "auto" }}
            dangerouslySetInnerHTML={{ __html: html }}
          />,
        );
      } catch {
        nodes.push(<span key={i}>{seg}</span>);
      }
      return;
    }

    if (seg.startsWith("$") && seg.endsWith("$") && seg.length > 2) {
      // Inline math
      const expr = seg.slice(1, -1);
      try {
        const html = katex.renderToString(expr, {
          displayMode: false,
          throwOnError: false,
        });
        nodes.push(<span key={i} dangerouslySetInnerHTML={{ __html: html }} />);
      } catch {
        nodes.push(<span key={i}>{seg}</span>);
      }
      return;
    }

    // Plain text: handle **bold**, *italic*, and \n
    seg.split("\n").forEach((line, li, lines) => {
      if (li > 0) nodes.push(<br key={`${i}-br-${li}`} />);

      line.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g).forEach((chunk, ci) => {
        if (chunk.startsWith("**") && chunk.endsWith("**")) {
          nodes.push(
            <strong key={`${i}-${li}-${ci}`}>{chunk.slice(2, -2)}</strong>,
          );
        } else if (
          chunk.startsWith("*") &&
          chunk.endsWith("*") &&
          chunk.length > 2
        ) {
          nodes.push(<em key={`${i}-${li}-${ci}`}>{chunk.slice(1, -1)}</em>);
        } else {
          nodes.push(chunk);
        }
      });
    });
  });

  return <>{nodes}</>;
}
