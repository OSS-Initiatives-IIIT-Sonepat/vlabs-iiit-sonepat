// The mathematics of the model labs against closed formulas and against
// values worked out in another way.
import { describe, expect, it } from "vitest";

import * as semi from "@/labs/model/semiconductor";
import * as sig from "@/labs/model/signals";
import { cocomo, halstead } from "@/labs/model/software";

describe("signals", () => {
  it("folds a frequency back below fs/2", () => {
    expect(sig.aliasOf(1800, 2000)).toBe(200);
    expect(sig.aliasOf(500, 8000)).toBe(500);
    // samples of the tone and of its alias are the same
    for (let n = 0; n < 20; n++)
      expect(Math.cos((2 * Math.PI * 2600 * n) / 2000)).toBeCloseTo(
        Math.cos((2 * Math.PI * sig.aliasOf(2600, 2000) * n) / 2000),
        9,
      );
  });

  it("follows the 6 dB per bit rule", () => {
    for (const bits of [6, 8, 10, 12])
      expect(Math.abs(sig.sqnr(1, bits) - (6.02 * bits + 1.76))).toBeLessThan(
        0.5,
      );
  });

  it("expands what it has compressed", () => {
    for (const law of ["none", "mu", "a"] as const)
      for (const x of [-1, -0.3, -0.005, 0, 0.001, 0.0114, 0.5, 1])
        expect(sig.expand(sig.compress(x, law), law)).toBeCloseTo(x, 12);
    // G.711 segment ends: µ-law gives 1/255 of full scale 1/8 of the range
    expect(sig.compress(1 / 255, "mu")).toBeCloseTo(1 / 8, 10);
  });

  it("transforms back and forth", () => {
    const x = [1, -2, 0.5, 4, 0, 3, -1];
    sig.idft(sig.dft(x)).forEach(([re, im], i) => {
      expect(re).toBeCloseTo(x[i], 10);
      expect(im).toBeCloseTo(0, 10);
    });
  });

  it("designs symmetrical FIR filters with the gains they should have", () => {
    for (const band of [
      "lowpass",
      "highpass",
      "bandpass",
      "bandstop",
    ] as const) {
      const h = sig.firDesign(band, 101, "hamming", 0.1, 0.3);
      h.forEach((v, i) => expect(v).toBeCloseTo(h[100 - i], 12));
      const passes = {
        lowpass: [1, 0, 0],
        highpass: [0, 1, 1],
        bandpass: [0, 1, 0],
        bandstop: [1, 0, 1],
      }[band];
      [0, 0.2, 0.5].forEach((f, i) =>
        expect(Math.abs(sig.firGain(h, f) - passes[i])).toBeLessThan(0.01),
      );
    }
  });

  it("designs IIR filters that follow the analog formulas", () => {
    const w = (f: number) => Math.tan(Math.PI * f) / Math.tan(Math.PI * 0.1);
    for (const n of [1, 2, 3, 4, 7])
      for (const f of [0.02, 0.1, 0.17, 0.3]) {
        expect(
          sig.iirGain(sig.iirDesign("butterworth", n, 0.1), f),
        ).toBeCloseTo(1 / Math.sqrt(1 + w(f) ** (2 * n)), 9);
        const T =
          w(f) <= 1
            ? Math.cos(n * Math.acos(Math.min(1, w(f))))
            : Math.cosh(n * Math.acosh(w(f)));
        expect(
          sig.iirGain(sig.iirDesign("chebyshev", n, 0.1, 1), f),
        ).toBeCloseTo(1 / Math.sqrt(1 + (10 ** 0.1 - 1) * T * T), 7);
      }
  });

  it("has the Fourier coefficients that integration gives", () => {
    const steps = 20000;
    for (const wave of ["square", "triangle", "sawtooth", "pulse"] as const)
      for (const n of [0, 1, 2, 3, 4]) {
        let [a, b] = [0, 0];
        for (let i = 0; i < steps; i++) {
          const t = (i + 0.5) / steps;
          const x = sig.waveAt(wave, t);
          a += x * Math.cos(2 * Math.PI * n * t);
          b += x * Math.sin(2 * Math.PI * n * t);
        }
        const k = (n === 0 ? 1 : 2) / steps;
        const [an, bn] = sig.fourier(wave, n);
        expect(an, `${wave} a${n}`).toBeCloseTo(a * k, 3);
        expect(bn, `${wave} b${n}`).toBeCloseTo(b * k, 3);
      }
  });
});

describe("silicon", () => {
  it("keeps charge neutral and n·p = ni²", () => {
    for (const T of [100, 300, 600])
      for (const dopant of ["phosphorus", "boron"] as const) {
        const e = semi.equilibrium(dopant, 1e16, T);
        const ions = 1e16 * e.ionised * (dopant === "boron" ? -1 : 1);
        expect(Math.abs(e.p - e.n + ions) / 1e16).toBeLessThan(1e-9);
        expect(Math.log(e.n) + Math.log(e.p)).toBeCloseTo(
          2 * Math.log(semi.intrinsic(T)),
          6,
        );
      }
    expect(semi.intrinsic(300)).toBeGreaterThan(0.9e10);
    expect(semi.intrinsic(300)).toBeLessThan(1.1e10);
  });

  it("balances the junction: equal charge, and the field's area is the voltage", () => {
    for (const v of [0.3, 0, -10]) {
      const j = semi.junction(1e18, 1e16, v);
      expect((j.xp * 1e18) / (j.xn * 1e16)).toBeCloseTo(1, 9);
      expect((j.field * (j.xp + j.xn)) / 2).toBeCloseTo(j.vbi - v, 9);
    }
  });

  it("has a MOS capacitance equal to dQ/dV", () => {
    const mos = { nd: 1e16, tox: 20e-7 };
    const charge = (vg: number) =>
      -semi.surfaceCharge(mos.nd, semi.surfacePotential(mos, vg));
    for (const vg of [2, 0.5, -0.4, -0.8, -2]) {
      const c = (charge(vg + 1e-3) - charge(vg - 1e-3)) / 2e-3;
      expect(semi.mosCapacitance(mos, vg, true) / c).toBeCloseTo(1, 3);
    }
  });

  it("has a flat-band capacitance given by the Debye length", () => {
    const mos = { nd: 1e16, tox: 20e-7 };
    const { cox } = semi.mosConstants(mos);
    const debye = Math.sqrt((semi.EPS_SI * semi.KB * 300) / (semi.Q * mos.nd));
    const want = 1 / (1 / cox + debye / semi.EPS_SI);
    expect(semi.mosCapacitance(mos, 0, false) / want).toBeCloseTo(1, 2);
  });

  it("bends the bands back to zero deep in the silicon", () => {
    const mos = { nd: 1e16, tox: 20e-7 };
    for (const vg of [-3, -0.5, 2]) {
      const bend = semi.bandBending(mos, vg, 1e-4);
      expect(bend[0][1]).toBeCloseTo(semi.surfacePotential(mos, vg), 9);
      expect(Math.abs(bend[bend.length - 1][1])).toBeLessThan(1e-3);
    }
  });
});

describe("software measures", () => {
  it("gives Boehm's effort", () => {
    // 32 KLOC, organic: 2.4 · 32^1.05
    expect(cocomo("organic", 32, null).effort).toBeCloseTo(91.33, 2);
    expect(cocomo("organic", 32, null).months).toBeCloseTo(13.9, 1);
  });

  it("counts tokens as by hand", () => {
    const h = halstead(
      "int max(int a, int b) { if (a > b) return a; return b; }",
    );
    expect([h.n1, h.n2, h.N1, h.N2]).toEqual([9, 2, 14, 6]);
  });
});
