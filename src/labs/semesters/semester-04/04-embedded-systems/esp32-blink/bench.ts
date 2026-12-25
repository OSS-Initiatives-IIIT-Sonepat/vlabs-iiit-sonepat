import { type BenchConfig } from "@/labs/bench/types";

const SKETCH = `void setup() {
  pinMode(2, OUTPUT);
}
void loop() {
  digitalWrite(2, HIGH);
  delay(500);
  digitalWrite(2, LOW);
  delay(500);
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
    { set: { esp: { usb: true, sketch: SKETCH } }, read: true, run: 0.2 },
    { read: true, run: 0.7 },
  ],
};
