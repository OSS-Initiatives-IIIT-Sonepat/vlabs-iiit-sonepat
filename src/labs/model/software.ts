// Measures for the software engineering labs.

export type Mode = "organic" | "semidetached" | "embedded";
/** COCOMO 81: effort = a·KLOC^b person-months, time = 2.5·effort^d months. */
export const COCOMO: Record<
  Mode,
  { basic: number; intermediate: number; b: number; d: number }
> = {
  organic: { basic: 2.4, intermediate: 3.2, b: 1.05, d: 0.38 },
  semidetached: { basic: 3.0, intermediate: 3.0, b: 1.12, d: 0.35 },
  embedded: { basic: 3.6, intermediate: 2.8, b: 1.2, d: 0.32 },
};
/** `drivers` is the product of the cost drivers; null means basic COCOMO. */
export function cocomo(mode: Mode, kloc: number, drivers: number | null) {
  const { basic, intermediate, b, d } = COCOMO[mode];
  const effort =
    drivers === null ? basic * kloc ** b : intermediate * kloc ** b * drivers;
  const months = 2.5 * effort ** d;
  return { effort, months, staff: effort / months };
}

const KEYWORDS = new Set(["int", "if", "else", "while", "for", "return"]);
/** Counts operators and operands of a C fragment; a bracket pair is one operator. */
export function halstead(code: string) {
  const operators = new Map<string, number>();
  const operands = new Map<string, number>();
  const count = (m: Map<string, number>, k: string) =>
    m.set(k, (m.get(k) ?? 0) + 1);
  const tokens = code.match(/[A-Za-z_]\w*|\d+|<=|>=|==|!=|&&|\|\||\S/g) ?? [];
  tokens.forEach((t, i) => {
    if (/^[)\]}]$/.test(t)) return; // counted with its opening bracket
    if (t === "(" || t === "[" || t === "{")
      count(operators, { "(": "( )", "[": "[ ]", "{": "{ }" }[t]);
    else if (/^\d/.test(t)) count(operands, t);
    else if (/^\w/.test(t))
      count(KEYWORDS.has(t) || tokens[i + 1] === "(" ? operators : operands, t);
    else count(operators, t);
  });
  const total = (m: Map<string, number>) =>
    [...m.values()].reduce((a, b) => a + b, 0);
  const [n1, n2, N1, N2] = [
    operators.size,
    operands.size,
    total(operators),
    total(operands),
  ];
  const volume = (N1 + N2) * Math.log2(n1 + n2);
  const difficulty = (n1 / 2) * (N2 / n2);
  return {
    operators,
    operands,
    n1,
    n2,
    N1,
    N2,
    volume,
    difficulty,
    effort: volume * difficulty,
  };
}
