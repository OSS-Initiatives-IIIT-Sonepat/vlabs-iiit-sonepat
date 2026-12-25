// The model of every model lab, by lab id. The page gets a lab's text from the
// server; a function cannot travel that way, so the workbench looks it up here.

import { architecture8085Lab } from "@/labs/semesters/semester-04/03-microprocessors-and-microcontrollers/02-architecture";
import { addressLatch8085Lab } from "@/labs/semesters/semester-04/03-microprocessors-and-microcontrollers/03-address-latch";
import { timingDiagram8085Lab } from "@/labs/semesters/semester-04/03-microprocessors-and-microcontrollers/04-timing-diagram";
import { memoryInterfacing8085Lab } from "@/labs/semesters/semester-04/03-microprocessors-and-microcontrollers/05-memory-interfacing";
import { stackSubroutine8085Lab } from "@/labs/semesters/semester-04/03-microprocessors-and-microcontrollers/06-stack-subroutine";
import { interrupts8085Lab } from "@/labs/semesters/semester-04/03-microprocessors-and-microcontrollers/07-interrupts";
import { serialIo8085Lab } from "@/labs/semesters/semester-04/03-microprocessors-and-microcontrollers/08-serial-io";
import { ppi8255Lab } from "@/labs/semesters/semester-04/03-microprocessors-and-microcontrollers/09-8255-ppi";
import { timer8254Lab } from "@/labs/semesters/semester-04/03-microprocessors-and-microcontrollers/10-8254-timer";
import { pic8259Lab } from "@/labs/semesters/semester-04/03-microprocessors-and-microcontrollers/11-8259-pic";
import { keypad8255Lab } from "@/labs/semesters/semester-04/03-microprocessors-and-microcontrollers/12-keypad";
import { trafficLight8255Lab } from "@/labs/semesters/semester-04/03-microprocessors-and-microcontrollers/13-traffic-light";
import { stepperMotor8255Lab } from "@/labs/semesters/semester-04/03-microprocessors-and-microcontrollers/14-stepper-motor";
import { addressing8086Lab } from "@/labs/semesters/semester-04/03-microprocessors-and-microcontrollers/15-8086-addressing";
import { timer8051Lab } from "@/labs/semesters/semester-04/03-microprocessors-and-microcontrollers/16-8051-timer";
import { samplingTheoremLab } from "@/labs/semesters/semester-04/05-signals-dsp/01-sampling-theorem";
import { quantizationLab } from "@/labs/semesters/semester-04/05-signals-dsp/02-quantization";
import { compandingLab } from "@/labs/semesters/semester-04/05-signals-dsp/03-companding";
import { ltiPropertiesLab } from "@/labs/semesters/semester-04/05-signals-dsp/04-lti-properties";
import { convolutionSystemsLab } from "@/labs/semesters/semester-04/05-signals-dsp/05-convolution-systems";
import { dftIdftLab } from "@/labs/semesters/semester-04/05-signals-dsp/06-dft-idft";
import { transformPropertiesLab } from "@/labs/semesters/semester-04/05-signals-dsp/07-transform-properties";
import { firLowpassHighpassLab } from "@/labs/semesters/semester-04/05-signals-dsp/08-fir-lowpass-highpass";
import { firBandpassBandstopLab } from "@/labs/semesters/semester-04/05-signals-dsp/09-fir-bandpass-bandstop";
import { iirFilterLab } from "@/labs/semesters/semester-04/05-signals-dsp/10-iir-filter";
import { fourierCoefficientsLab } from "@/labs/semesters/semester-04/05-signals-dsp/11-fourier-coefficients";
import { carrierConcentrationLab } from "@/labs/semesters/semester-05/02-semiconductor-devices/01-carrier-concentration";
import { pnJunctionDepletionLab } from "@/labs/semesters/semester-05/02-semiconductor-devices/02-pn-junction-depletion";
import { mosBandDiagramLab } from "@/labs/semesters/semester-05/02-semiconductor-devices/03-mos-band-diagram";
import { mosCvLab } from "@/labs/semesters/semester-05/02-semiconductor-devices/04-mos-cv";
import { requirementsLab } from "@/labs/semesters/semester-05/03-software-engineering/01-requirements";
import { projectMetricsLab } from "@/labs/semesters/semester-05/03-software-engineering/02-project-metrics";
import { useCaseLab } from "@/labs/semesters/semester-05/03-software-engineering/03-use-case";
import { erModellingLab } from "@/labs/semesters/semester-05/03-software-engineering/04-er-modelling";
import { domainClassesLab } from "@/labs/semesters/semester-05/03-software-engineering/05-domain-classes";
import { statechartActivityLab } from "@/labs/semesters/semester-05/03-software-engineering/06-statechart-activity";
import { classSequenceLab } from "@/labs/semesters/semester-05/03-software-engineering/07-class-sequence";
import { dataFlowLab } from "@/labs/semesters/semester-05/03-software-engineering/08-data-flow";
import { testCoverageLab } from "@/labs/semesters/semester-05/03-software-engineering/09-test-coverage";
import { testSuitesLab } from "@/labs/semesters/semester-05/03-software-engineering/10-test-suites";

import { type ModelLab } from "./model-lab";
import { type Model } from "./types";

export const MODEL_LABS: readonly ModelLab[] = [
  architecture8085Lab,
  addressLatch8085Lab,
  timingDiagram8085Lab,
  memoryInterfacing8085Lab,
  stackSubroutine8085Lab,
  interrupts8085Lab,
  serialIo8085Lab,
  ppi8255Lab,
  timer8254Lab,
  pic8259Lab,
  keypad8255Lab,
  trafficLight8255Lab,
  stepperMotor8255Lab,
  addressing8086Lab,
  timer8051Lab,
  samplingTheoremLab,
  quantizationLab,
  compandingLab,
  ltiPropertiesLab,
  convolutionSystemsLab,
  dftIdftLab,
  transformPropertiesLab,
  firLowpassHighpassLab,
  firBandpassBandstopLab,
  iirFilterLab,
  fourierCoefficientsLab,
  carrierConcentrationLab,
  pnJunctionDepletionLab,
  mosBandDiagramLab,
  mosCvLab,
  requirementsLab,
  projectMetricsLab,
  useCaseLab,
  erModellingLab,
  domainClassesLab,
  statechartActivityLab,
  classSequenceLab,
  dataFlowLab,
  testCoverageLab,
  testSuitesLab,
];

export const MODELS: Readonly<Record<string, Model>> = Object.fromEntries(
  MODEL_LABS.map((lab) => [lab.model.id, lab.model]),
);
