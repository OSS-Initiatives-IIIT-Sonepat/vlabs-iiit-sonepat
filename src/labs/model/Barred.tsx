// Names of active LOW signals: the text between two ~ gets a bar.

export const plain = (text: string) => text.replaceAll("~", "");

/** Works inside HTML and, with `svg`, inside an SVG text. */
export function Barred({ text, svg }: { text: string; svg?: boolean }) {
  if (!text.includes("~")) return text;
  const Tag = svg ? "tspan" : "span";
  return text.split("~").map((part, i) => (
    <Tag
      key={i}
      style={i % 2 ? { textDecoration: "overline", stroke: "none" } : undefined}
    >
      {part}
    </Tag>
  ));
}
