import { type BenchConfig } from "@/labs/bench/types";

const SKETCH = `void setup() {
  pinMode(4, INPUT_PULLUP);
  Serial.begin(115200);
}
void loop() {
  Serial.println(digitalRead(4));
  delay(200);
}
`;

export const bench: BenchConfig = {
  symbols: { board: "esp", usb_5v: null, r_pu: null, rail: null },
  steps: [
    {},
    {},
    {},
    {},
    { set: { esp: { usb: true, sketch: SKETCH } }, read: true, run: 0.3 },
    { hand: { btn1: { pressed: true } }, read: true, run: 0.3 },
  ],
};
