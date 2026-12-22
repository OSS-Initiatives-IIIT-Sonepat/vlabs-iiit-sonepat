/**
 * Chip set A — side-effect imports that register the behavioral models:
 *   gates:     sn7400, sn7404, sn7408, sn7432, sn7486
 *   flipflops: sn7474
 *   timer555:  ne555
 *   opamp:     lm358, lm324, lm741, lm393
 *   combinational, sequential: the 74xx set on logic-kit.ts
 */
import './gates'
import './flipflops'
import './timer555'
import './opamp'
import './combinational'
import './sequential'
