// Every lab written with benchLab. Each carries its own expected readings.

import { rcDifferentiatorIntegratorLab } from "@/labs/semesters/semester-01/01-analog-electronics/20-rc-differentiator-integrator";
import { opampDifferentiatorIntegratorLab } from "@/labs/semesters/semester-01/01-analog-electronics/21-opamp-differentiator-integrator";
import { schmittTriggerLab } from "@/labs/semesters/semester-01/01-analog-electronics/22-schmitt-trigger";
import { timer555AstableLab } from "@/labs/semesters/semester-01/01-analog-electronics/23-555-astable";
import { timer555MonostableLab } from "@/labs/semesters/semester-01/01-analog-electronics/24-555-monostable";
import { activeFiltersLab } from "@/labs/semesters/semester-01/01-analog-electronics/25-active-filters";
import { nChannelJfetLab } from "@/labs/semesters/semester-01/01-analog-electronics/26-n-channel-jfet";
import { pChannelJfetLab } from "@/labs/semesters/semester-01/01-analog-electronics/27-p-channel-jfet";
import { gummelPlotLab } from "@/labs/semesters/semester-01/01-analog-electronics/28-gummel-plot";
import { oscilloscopeFunctionGeneratorLab } from "@/labs/semesters/semester-01/01-analog-electronics/29-oscilloscope-function-generator";
import { csAmplifierFrequencyResponseLab } from "@/labs/semesters/semester-01/01-analog-electronics/30-cs-amplifier-frequency-response";
import { rectifiersCapacitorFiltersLab } from "@/labs/semesters/semester-01/01-analog-electronics/rectifiers-capacitor-filters";
import { ohmsLawLab } from "@/labs/semesters/semester-01/03-FEE/ohms-law";
import { familiarisationCapacitorLab } from "@/labs/semesters/semester-01/03-FEE/familiarisation-capacitor";
import { familiarisationInductorLab } from "@/labs/semesters/semester-01/03-FEE/familiarisation-inductor";
import { familiarisationResistorLab } from "@/labs/semesters/semester-01/03-FEE/familiarisation-resistor";
import { millmanTheoremLab } from "@/labs/semesters/semester-01/03-FEE/millman-theorem";
import { reciprocityTheoremLab } from "@/labs/semesters/semester-01/03-FEE/reciprocity-theorem";
import { tellegenTheoremLab } from "@/labs/semesters/semester-01/03-FEE/tellegen-theorem";
import { compensationTheoremLab } from "@/labs/semesters/semester-01/03-FEE/compensation-theorem";
import { twoPortNetworkLab } from "@/labs/semesters/semester-01/03-FEE/two-port-network";
import { blackBoxLab } from "@/labs/semesters/semester-01/03-FEE/black-box";
import { threePhasePowerLab } from "@/labs/semesters/semester-01/03-FEE/three-phase-power";
import { logicFamiliesLab } from "@/labs/semesters/semester-02/01-digital-electronics/logic-families";
import { decoderFunctionsLab } from "@/labs/semesters/semester-02/01-digital-electronics/decoder-functions";
import { serialAdderLab } from "@/labs/semesters/semester-02/02-advanced-adders/serial-adder";
import { finiteStateMachinesLab } from "@/labs/semesters/semester-02/04-sequential-logic/03-finite-state-machines";
import { synchronousFsmDesignLab } from "@/labs/semesters/semester-02/04-sequential-logic/04-synchronous-fsm-design";
import { magnitudeComparator4BitLab } from "@/labs/semesters/semester-02/05-digital-logic-design/magnitude-comparator-4bit";
import { universalShiftRegisterLab } from "@/labs/semesters/semester-02/05-digital-logic-design/universal-shift-register";
import { ringJohnsonCounterLab } from "@/labs/semesters/semester-02/05-digital-logic-design/ring-johnson-counter";
import { maxwellBridgeLab } from "@/labs/semesters/semester-02/06-electrical-measurements/01-maxwell-bridge";
import { hayBridgeLab } from "@/labs/semesters/semester-02/06-electrical-measurements/02-hay-bridge";
import { owenBridgeLab } from "@/labs/semesters/semester-02/06-electrical-measurements/03-owen-bridge";
import { andersonBridgeLab } from "@/labs/semesters/semester-02/06-electrical-measurements/04-anderson-bridge";
import { qMeterLab } from "@/labs/semesters/semester-02/06-electrical-measurements/05-q-meter";
import { scheringBridgeLab } from "@/labs/semesters/semester-02/06-electrical-measurements/06-schering-bridge";
import { deSautyBridgeLab } from "@/labs/semesters/semester-02/06-electrical-measurements/07-de-sauty-bridge";
import { wienSeriesBridgeLab } from "@/labs/semesters/semester-02/06-electrical-measurements/08-wien-series-bridge";
import { careyFosterBridgeLab } from "@/labs/semesters/semester-02/06-electrical-measurements/09-carey-foster-bridge";
import { kelvinDoubleBridgeLab } from "@/labs/semesters/semester-02/06-electrical-measurements/10-kelvin-double-bridge";
import { megohmBridgeLab } from "@/labs/semesters/semester-02/06-electrical-measurements/11-megohm-bridge";
import { wienRobinsonBridgeLab } from "@/labs/semesters/semester-02/06-electrical-measurements/12-wien-robinson-bridge";
import { gpioInterfacingLab } from "@/labs/semesters/semester-04/02-peripheral-interfacing/gpio-interfacing";
import { sevenSegmentDisplayLab } from "@/labs/semesters/semester-04/02-peripheral-interfacing/seven-segment-display";
import { adcDacLab } from "@/labs/semesters/semester-04/02-peripheral-interfacing/adc-dac";
import { basicComputerLab } from "@/labs/semesters/semester-03/06-processor-design/basic-computer";
import { instructionPipelineLab } from "@/labs/semesters/semester-03/06-processor-design/instruction-pipeline";
import { ioOrganisationLab } from "@/labs/semesters/semester-03/07-memory-and-io/io-organisation";
import { type BenchLab } from "@/labs/experiments/bench-lab";
import { arduinoIntroLab } from "@/labs/semesters/semester-04/04-embedded-systems/arduino-intro";
import { arduinoBlinkLab } from "@/labs/semesters/semester-04/04-embedded-systems/arduino-blink";
import { arduinoButtonLab } from "@/labs/semesters/semester-04/04-embedded-systems/arduino-button";
import { arduinoAnalogInputLab } from "@/labs/semesters/semester-04/04-embedded-systems/arduino-analog-input";
import { arduinoPwmDimmerLab } from "@/labs/semesters/semester-04/04-embedded-systems/arduino-pwm-dimmer";
import { arduinoTrafficLightLab } from "@/labs/semesters/semester-04/04-embedded-systems/arduino-traffic-light";

export const BENCH_LABS: readonly BenchLab[] = [
  rcDifferentiatorIntegratorLab,
  opampDifferentiatorIntegratorLab,
  schmittTriggerLab,
  timer555AstableLab,
  timer555MonostableLab,
  activeFiltersLab,
  nChannelJfetLab,
  pChannelJfetLab,
  gummelPlotLab,
  oscilloscopeFunctionGeneratorLab,
  csAmplifierFrequencyResponseLab,
  rectifiersCapacitorFiltersLab,
  ohmsLawLab,
  familiarisationCapacitorLab,
  familiarisationInductorLab,
  familiarisationResistorLab,
  millmanTheoremLab,
  reciprocityTheoremLab,
  tellegenTheoremLab,
  compensationTheoremLab,
  twoPortNetworkLab,
  blackBoxLab,
  threePhasePowerLab,
  logicFamiliesLab,
  decoderFunctionsLab,
  serialAdderLab,
  finiteStateMachinesLab,
  synchronousFsmDesignLab,
  magnitudeComparator4BitLab,
  universalShiftRegisterLab,
  ringJohnsonCounterLab,
  maxwellBridgeLab,
  hayBridgeLab,
  owenBridgeLab,
  andersonBridgeLab,
  qMeterLab,
  scheringBridgeLab,
  deSautyBridgeLab,
  wienSeriesBridgeLab,
  careyFosterBridgeLab,
  kelvinDoubleBridgeLab,
  megohmBridgeLab,
  wienRobinsonBridgeLab,
  arduinoIntroLab,
  arduinoBlinkLab,
  arduinoButtonLab,
  arduinoAnalogInputLab,
  arduinoPwmDimmerLab,
  arduinoTrafficLightLab,
  gpioInterfacingLab,
  sevenSegmentDisplayLab,
  adcDacLab,
  basicComputerLab,
  instructionPipelineLab,
  ioOrganisationLab,
];
