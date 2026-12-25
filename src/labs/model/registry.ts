// The model of every model lab, by lab id. The page gets a lab's text from the
// server; a function cannot travel that way, so the workbench looks it up here.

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
