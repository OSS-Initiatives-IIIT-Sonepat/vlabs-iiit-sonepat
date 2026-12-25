import { type BenchConfig } from "@/labs/bench/types";

const sketch = (duty: number) => `void setup() {
  ledcAttach(5, 5000, 8);
}
void loop() {
  ledcWrite(5, ${duty});
}
`;

export const bench: BenchConfig = {
  symbols: { board: "esp", usb_5v: null },
  steps: [
    {},
    {},
    {},
    {},
    {},
    { set: { esp: { usb: true, sketch: sketch(64) } }, read: true, run: 0.1 },
    { set: { esp: { sketch: sketch(128) } }, read: true, run: 0.1 },
    { set: { esp: { sketch: sketch(255) } }, read: true, run: 0.1 },
  ],
};
