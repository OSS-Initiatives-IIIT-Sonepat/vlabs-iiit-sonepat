import { type BenchConfig } from "@/labs/bench/types";

const SKETCH = `void setup() {
  Serial.begin(115200);
  Serial.println("setup: runs once");
}

void loop() {
  Serial.println("loop: one more round");
  delay(1000);
}
`;

export const bench: BenchConfig = {
  steps: [
    {},
    { set: { esp: { usb: true } }, point: ["usb"] },
    { point: ["usbChip"] },
    { point: ["regulator"] },
    { point: ["module"] },
    { point: ["enButton", "bootButton"] },
    { point: ["powerLed"] },
    { read: true, point: ["3V3", "5V", "GND"] },
    { point: ["GPIO6", "GPIO34", "GPIO2"] },
    { set: { esp: { sketch: SKETCH } }, read: true, run: 1.5 },
  ],
};
