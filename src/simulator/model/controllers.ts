/**
 * The bare controllers and the board that run the user's own program: their
 * pins, where those are, and the program a new one starts with.
 */
import type { OffboardShape } from './breadboard'
import type { StripRow } from './types'

const range = (prefix: string, n: number) => Array.from({ length: n }, (_, i) => `${prefix}${i}`)

/** AT89S52, the 8051 of most labs, in its 40-pin package. */
export const AT89S52_PINS: readonly string[] = [
  ...range('P1.', 8), 'RST', ...range('P3.', 8), 'XTAL2', 'XTAL1', 'GND',
  ...range('P2.', 8), 'PSEN', 'ALE', 'EA', ...range('P0.', 8).reverse(), 'VCC',
]
export const PIC18F4550_PINS: readonly string[] = [
  'MCLR', ...range('RA', 6), 'RE0', 'RE1', 'RE2', 'VDD', 'VSS', 'OSC1', 'OSC2', 'RC0', 'RC1', 'RC2', 'VUSB',
  'RD0', 'RD1', 'RD2', 'RD3', 'RC4', 'RC5', 'RC6', 'RC7', 'RD4', 'RD5', 'RD6', 'RD7', 'VSS2', 'VDD2',
  ...range('RB', 8),
]
export const ADC0804_PINS: readonly string[] = [
  'CS', 'RD', 'WR', 'CLKIN', 'INTR', 'VIN+', 'VIN-', 'AGND', 'VREF/2', 'DGND',
  ...range('DB', 8).reverse(), 'CLKR', 'VCC',
]

/** A 0.6 inch wide package: its legs reach over to rows g and d. */
export const WIDE_DIP: { dCol: number; row: StripRow }[] = Array.from({ length: 40 }, (_, i) =>
  i < 20 ? { dCol: i, row: 'g' } : { dCol: 39 - i, row: 'd' },
)

export const BLINK_8051 = `#include <reg51.h>
sbit LED = P1^0;

void delay(unsigned int ms) {
  unsigned int i, j;
  for (i = 0; i < ms; i++)
    for (j = 0; j < 120; j++);   // about 1 ms
}

void main(void) {
  while (1) {
    LED = 0; delay(500);
    LED = 1; delay(500);
  }
}
`
export const BLINK_PIC = `#include <xc.h>
#define _XTAL_FREQ 8000000UL

void main(void) {
  OSCCON = 0x70;            // 8 MHz
  TRISDbits.TRISD0 = 0;     // RD0 is an output
  while (1) {
    LATDbits.LATD0 = 1; __delay_ms(500);
    LATDbits.LATD0 = 0; __delay_ms(500);
  }
}
`
export const BLINK_ESP32 = `void setup() {
  pinMode(2, OUTPUT);
}

void loop() {
  digitalWrite(2, HIGH);
  delay(500);
  digitalWrite(2, LOW);
  delay(500);
}
`

// ------------------------------------------- ESP32-DevKitC with 38 pins

/** Units per millimetre; one unit is 0.1 inch. */
const MM = 1 / 2.54
/** Name and print of each pin, USB end first: the row at the back, then the one in front. */
export const ESP32_BACK: readonly [string, string][] = [
  ['5V', '5V'], ['GND', 'GND'], ['GPIO10', 'SD3'], ['GPIO9', 'SD2'], ['GPIO13', 'S13'], ['GND2', 'GND'],
  ['GPIO12', 'S12'], ['GPIO14', 'S14'], ['GPIO27', 'S27'], ['GPIO26', 'S26'], ['GPIO25', 'S25'],
  ['GPIO33', 'S33'], ['GPIO32', 'S32'], ['GPIO35', 'S35'], ['GPIO34', 'S34'], ['GPIO39', 'SN'],
  ['GPIO36', 'SP'], ['EN', 'EN'], ['3V3', '3V3'],
]
export const ESP32_FRONT: readonly [string, string][] = [
  ['GPIO6', 'CLK'], ['GPIO7', 'SD0'], ['GPIO8', 'SD1'], ['GPIO15', 'S15'], ['GPIO2', 'S2'], ['GPIO0', 'S0'],
  ['GPIO4', 'S4'], ['GPIO16', 'S16'], ['GPIO17', 'S17'], ['GPIO5', 'S5'], ['GPIO18', 'S18'], ['GPIO19', 'S19'],
  ['GND3', 'GND'], ['GPIO21', 'S21'], ['GPIO3', 'RXD'], ['GPIO1', 'TXD'], ['GPIO22', 'S22'], ['GPIO23', 'S23'],
  ['GND4', 'GND'],
]
export const ESP32_BOARD_PINS: readonly string[] = [...ESP32_BACK, ...ESP32_FRONT].map(([name]) => name)

export const ESP32_SIZE = { w: 54.4 * MM, d: 27.9 * MM }
/** The table, and the board standing on its pins above it. */
export const ESP32_BASE_Y = -0.95
export const ESP32_LIFT = 8.5 * MM
export const ESP32_PCB_H = 1.6 * MM
export const ESP32_ROW = 12.7 * MM
const top = ESP32_BASE_Y + ESP32_LIFT + ESP32_PCB_H
export const ESP32_SHAPE: OffboardShape = {
  ...ESP32_SIZE,
  h: top + 3.4 * MM,
  y: top,
  terminals: ESP32_BOARD_PINS.map((_, i) => ({
    x: ESP32_SIZE.w / 2 + (i % 19) - 9,
    z: ESP32_SIZE.d / 2 + (i < 19 ? -ESP32_ROW : ESP32_ROW),
    exit: i < 19 ? -1 : 1,
  })),
}

/** Parts worth pointing at: place from the middle (mm) and height over the board (mm). */
const ESP32_PARTS = {
  usb: [-25.2, 0, 2.6],
  enButton: [-22.2, -7.6, 2.4],
  bootButton: [-22.2, 7.6, 2.4],
  regulator: [-12.5, -4.6, 1.6],
  usbChip: [-8, 2.6, 0.9],
  module: [11, 0, 3.2],
  powerLed: [-1.5, 6.2, 0.7],
} as const
export type Esp32Part = keyof typeof ESP32_PARTS

/** Top of a part, or of a pin, of the DevKitC whose back left corner stands at `at`. */
export function esp32PartTop(part: Esp32Part | string, at: { x: number; z: number }): { x: number; y: number; z: number } {
  const pin = ESP32_BOARD_PINS.indexOf(part)
  if (pin >= 0) {
    const t = ESP32_SHAPE.terminals[pin]
    return { x: at.x + t.x, y: top, z: at.z + t.z }
  }
  const [x, z, up] = ESP32_PARTS[part as Esp32Part]
  return { x: at.x + ESP32_SIZE.w / 2 + x * MM, y: top + up * MM, z: at.z + ESP32_SIZE.d / 2 + z * MM }
}
