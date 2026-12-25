// What the hero card says about each board. Written out here because reading it
// from the lab catalogue would put every lab in the landing page's download.
// src/labs/__tests__/hero-boards.test.ts keeps it equal to the catalogue.
//
// The order is authored. Each id also has a still in public/hero-thumbs and two
// in public/hero-boards, taken from the 3D view: retake them if a board changes.

export type HeroBoard = { id: string; title: string; chips: string };

export const HERO_BOARDS = [
  {
    id: "full-adder",
    title: "Full Adder",
    chips: "1× XOR  ·  1× AND  ·  1× OR",
  },
  {
    id: "half-subtractor",
    title: "Half Subtractor",
    chips: "1× XOR  ·  1× NOT  ·  1× AND",
  },
  {
    id: "full-subtractor",
    title: "Full Subtractor",
    chips: "1× XOR  ·  1× AND",
  },
  {
    id: "mux-2to1",
    title: "2:1 Multiplexer",
    chips: "1× NOT  ·  1× AND  ·  1× OR",
  },
  { id: "demux-1to2", title: "1:2 Demultiplexer", chips: "1× NOT  ·  1× AND" },
  {
    id: "encoder-4to2",
    title: "4:2 Priority Encoder",
    chips: "1× OR  ·  1× NOT  ·  1× AND",
  },
  {
    id: "decoder-2to4",
    title: "2:4 Binary Decoder",
    chips: "1× NOT  ·  1× AND",
  },
  { id: "zener-diode", title: "V-I Characteristics of Zener Diode", chips: "" },
  {
    id: "logic-gates",
    title: "Realisation of Basic Logic Gates",
    chips: "1× AND  ·  1× XOR  ·  1× NOT  ·  1× OR  ·  1× NAND  ·  1× NOR",
  },
] as const satisfies readonly HeroBoard[];

export type HeroBoardId = (typeof HERO_BOARDS)[number]["id"];
