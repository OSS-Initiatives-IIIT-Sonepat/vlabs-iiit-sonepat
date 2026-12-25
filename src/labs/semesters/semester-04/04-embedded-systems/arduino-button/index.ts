import { benchLab } from "@/labs/experiments/bench-lab";
import { button, uno, wire } from "@/labs/experiments/bench-parts";
import { box, link, mark } from "@/labs/schematics/draw";

const READ = `// Prints the level of pin 2: 1 = HIGH, 0 = LOW.
const int BUTTON = 2;

void setup() {
  pinMode(BUTTON, INPUT_PULLUP);
  Serial.begin(9600);
}

void loop() {
  Serial.println(digitalRead(BUTTON));
  delay(200);
}
`;
const LIGHT = `// The L light on the board is on while the button is held.
const int BUTTON = 2;
const int LED = 13;

void setup() {
  pinMode(BUTTON, INPUT_PULLUP);
  pinMode(LED, OUTPUT);
}

void loop() {
  bool pressed = (digitalRead(BUTTON) == LOW);
  digitalWrite(LED, pressed);
}
`;
const TOGGLE = `// Each press switches the L light over and is counted.
const int BUTTON = 2;
const int LED = 13;

int last = HIGH;      // level seen in the round before
bool lit = false;
int presses = 0;

void setup() {
  pinMode(BUTTON, INPUT_PULLUP);
  pinMode(LED, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int now = digitalRead(BUTTON);
  if (last == HIGH && now == LOW) {   // it has just gone down
    presses++;
    lit = !lit;
    digitalWrite(LED, lit);
    Serial.print("Presses: ");
    Serial.println(presses);
    delay(20);                        // let the contacts settle
  }
  last = now;
}
`;

const HELD = { btn1: { pressed: true } };

/* Pull-up 35 kΩ: pressed, 5 V / 35 kΩ = 0.14 mA flows to ground. */
export const arduinoButtonLab = benchLab({
  id: "arduino-button",
  title: "Read a Push-Button with Arduino",
  description:
    "Read a push-button on digital pin 2 with the chip's own pull-up resistor, light an LED while it is held, and count how often it is pressed.",
  tags: [
    "arduino",
    "digital input",
    "pull-up",
    "push-button",
    "debounce",
    "Serial",
  ],
  aim: "To read a push-button with a digital input, to understand why the input needs a pull-up resistor, and to tell a press from a button that is simply held down.",
  theory: [
    "`digitalRead(pin)` looks at the voltage on a pin and answers with one of two values. On a 5 V Uno, a voltage above about 3 V reads as HIGH (1), and one below about 1.5 V reads as LOW (0).",
    "**The problem: a floating pin.** A push-button only connects or disconnects. Wire it from pin 2 to ground, and a pressed button clearly gives 0 V. But when it is released, the pin is connected to nothing. An input draws almost no current, so stray signals from the mains or from your hand are enough to move it, and it reads 0 and 1 at random.",
    "**The cure: a pull-up resistor.** A resistor from the pin to 5 V holds the pin HIGH while the button is open. The chip has one of about 35 kΩ behind every pin, and `pinMode(2, INPUT_PULLUP)` switches it on. No extra part is needed.",
    "**Released.** No current flows through the pull-up, so it drops no voltage:",
    "$$V_{pin} = 5 - 0 \\times 35\\text{ k}\\Omega = 5\\text{ V} \\;\\Rightarrow\\; \\text{HIGH}$$",
    "**Pressed.** The button joins the pin to ground, and only a tiny current flows through the pull-up:",
    "$$V_{pin} = 0\\text{ V} \\;\\Rightarrow\\; \\text{LOW}, \\qquad I = \\frac{5\\text{ V}}{35\\text{ k}\\Omega} = 0.14\\text{ mA}$$",
    "So the logic is upside down, and this is the one thing to remember:",
    "$$\\boxed{\\text{pressed} = \\text{LOW} = 0}$$",
    "**Holding is not pressing again.** `loop()` runs thousands of times while you hold a button for a moment. To act once per press, the sketch must look for the *change* from HIGH to LOW, by comparing the level now with the level of the round before.",
    "**Bounce.** The metal contacts of a real button jump for a few milliseconds before they rest, and a fast sketch would count each jump. A short `delay(20)` after a press waits until they are quiet.",
  ],
  apparatus: [
    ["Arduino Uno R3", "With its USB cable. Quantity: 1"],
    ["Breadboard", "Half size. Quantity: 1"],
    ["Push-button", "Tactile, 4 legs. Quantity: 1"],
    ["Jumper wires", "Quantity: 3"],
  ],
  drawing: {
    width: 400,
    height: 240,
    caption: "INPUT_PULLUP: HIGH when open, LOW when pressed",
    elements: [
      box("uno", 100, 125, 100, "Arduino Uno", [], ["D2", "", "", "GND3"]),
      link("w_d2", 170, 95, 230, 95),
      mark("pushbutton", "btn1", 260, 95, "S1"),
      link("w_btn", 290, 95, 330, 95, 330, 155, 170, 155),
    ],
  },
  steps: [
    {
      label: "Place the push-button.",
      body: "Set the button across the centre gap, with its legs in columns 10 and 12. It has four legs but only two contacts: the two legs in column 10 are always joined, and so are the two in column 12. Pressing the button joins column 10 to column 12.",
      add: [uno, button("btn1", 10)],
      highlight: "btn1",
      title: "Push-Button across the Gap",
      caption: "Column 10 and column 12 are its contacts",
    },
    {
      label: "Wire pin 2 to the button.",
      body: "Take a blue jumper from pin 2 to column 10, row a. This is the line the sketch will read.",
      add: [wire("w_d2", "uno:D2", "a10", "blue")],
      highlight: "w_d2",
      title: "Pin 2 Watches Column 10",
      caption: "Nothing holds the pin yet",
    },
    {
      label: "Take the other side to ground.",
      body: "Join column 12 to the top − rail, and the rail to the Uno's GND. Now a press connects pin 2 straight to 0 V.\nThere is no resistor on the board. The one we need is inside the chip, and the sketch switches it on.",
      add: [
        wire("w_btn", "a12", "-12", "black"),
        wire("w_gnd", "uno:GND3", "-2", "black"),
      ],
      highlight: "w_btn",
      title: "Pressed: Pin 2 to Ground",
      caption: "The pull-up is inside the chip",
    },
    {
      label: "Read the released button.",
      body: "Plug in the cable, press Play and open the Serial Monitor. A new line appears every 200 ms, and it is always 1: the pull-up holds the pin at 5 V.\nThe number travels to the PC over the USB cable. `Serial.begin(9600)` sets the speed, 9600 bits per second.",
      set: { uno: { usb: true, sketch: READ } },
      highlight: "btn1",
      title: "Released: HIGH",
      caption: "digitalRead(2) = 1",
      prints: "1",
      expect: { "uno.D2": 5 },
    },
    {
      label: "Hold the button down.",
      body: "Hold the blue button below with the mouse, or with the space bar. The lines change to 0 at once, because the pin is now joined to ground. Let go, and they are 1 again.\nClick the Uno while you do this to read the voltage on pin 2: 5 V released, 0 V pressed.",
      hand: HELD,
      highlight: "btn1",
      title: "Pressed: LOW",
      caption: "digitalRead(2) = 0",
      prints: "0",
      expect: { "uno.D2": [0, 0.01] },
    },
    {
      label: "Let the button light an LED.",
      body: "This sketch copies the button to the L light on the board. Because pressed means LOW, it asks `digitalRead(BUTTON) == LOW`, which is true while the button is down.\nHold the button: L is on exactly as long as you hold it.",
      set: { uno: { sketch: LIGHT } },
      hand: HELD,
      highlight: "uno",
      point: ["pinLed"],
      run: 0.4,
      title: "L Follows the Button",
      caption: "Pressed = LOW, so the test is == LOW",
      expect: { "uno.D13": [5, 0.01] },
    },
    {
      label: "Count the presses.",
      body: "Now each press switches L over, and holding the button does nothing more. The `if` line is true only in the one round in which the level has just changed from HIGH to LOW.\nPress a few times and watch the count. Then delete the test `last == HIGH &&`, upload, and hold the button: the count races away. That is why the change matters, not the level.",
      set: { uno: { sketch: TOGGLE } },
      hand: HELD,
      highlight: "btn1",
      title: "One Count for Each Press",
      caption: "Act on the change from HIGH to LOW",
      prints: "Presses: 1",
      expect: { "uno.D13": [5, 0.01] },
    },
  ],
  observations: {
    paragraphs: ["Pin 2 is set to `INPUT_PULLUP`."],
    table: {
      headers: ["Button", "Voltage on pin 2", "digitalRead(2)", "L light"],
      rows: [
        ["Released", "5 V", "1 (HIGH)", "Off"],
        ["Held", "0 V", "0 (LOW)", "On"],
      ],
    },
  },
  conclusion: [
    "An input must never be left floating. `INPUT_PULLUP` holds the pin HIGH while the button is open, and a press pulls it LOW, so pressed reads as 0.",
    "To act once per press, a sketch compares the level now with the level before and waits for the change.",
  ],
});
