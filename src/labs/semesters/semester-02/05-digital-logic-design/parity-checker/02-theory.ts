import { type TheorySection } from "@/labs/lab-content.types";

export const theory: TheorySection = {
  id: "theory",
  type: "text",
  title: "Theory",
  paragraphs: [
    "Data that travel through a cable can be disturbed, and a 0 may arrive as a 1. How can the receiver notice? The simplest way is to send one more bit, the **parity bit**.",
    "**Even parity.** The sender counts the 1s and chooses the extra bit so that the total number of 1s is even. The receiver counts again. If the number is odd, something went wrong.",
    "**Building it.** An XOR gate gives 1 when an odd number of its inputs are 1. A chain of XOR gates does the same for any number of bits, and that is just what we need:",
    "$$\\boxed{P = B_3 \\oplus B_2 \\oplus B_1 \\oplus B_0}$$",
    "**Example 1:** the word 1011 has three 1s.",
    "$$P = 1 \\oplus 0 \\oplus 1 \\oplus 1 = 1$$",
    "We send 1011 and 1, together four 1s. Even.",
    "**Example 2:** the word 1001 has two 1s, already even.",
    "$$P = 1 \\oplus 0 \\oplus 0 \\oplus 1 = 0$$",
    "**At the receiver** all five bits go through XOR gates:",
    "$$E = B_3 \\oplus B_2 \\oplus B_1 \\oplus B_0 \\oplus P$$",
    "E = 0 means that all is well. E = 1 means that a bit has changed on the way.",
    "**What it cannot do.** If *two* bits change, the number of 1s is even again and nobody notices. Parity also does not tell *which* bit is wrong. It can only ask for the data to be sent again.",
    "**Odd parity** is the same with the last bit inverted. The total number of 1s is then always odd.",
    "**The circuit.** We calculate two halves first and then join them. This is faster than a long chain:",
    "$$P = (B_3 \\oplus B_2) \\oplus (B_1 \\oplus B_0)$$",
    "It takes three of the four gates of a 74HC86. In general, $n$ bits need $n - 1$ XOR gates. The green LED shows the parity bit.",
  ],
};
