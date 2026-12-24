/**
 * Independent laboratory results.
 *
 * `labReports` IS EMPTY BECAUSE NO COFFEE HAS BEEN TESTED YET. Add a report only
 * when you have the laboratory's own document in hand, and copy its numbers
 * exactly. Once one is added, the Lab Results page switches from "in
 * development" to showing results, and the matching product page links to it.
 * Step-by-step guide: docs/LAB-RESULTS.md
 */

export type Measurement = {
  name: string;
  /** The number exactly as reported, or null for "not detected". */
  value: number | null;
  unit: string;
  /** Analytical method as named on the report, e.g. "HPLC-DAD". */
  method: string;
  /** Smallest amount the method can reliably report, with its unit. */
  limitOfQuantification?: string;
};

export type SafetyScreen = {
  group: 'Mycotoxins' | 'Pesticides' | 'Heavy metals';
  name: string;
  /** As written on the report, e.g. "Not detected" or "0.4 µg/kg". */
  result: string;
  /** The limit the laboratory compared it with, including whose limit it is. */
  limit?: string;
  outcome: 'not-detected' | 'within-limit' | 'over-limit';
  method: string;
};

export type LabReport = {
  /** Used in the page address, e.g. "single-origin-b001". Lowercase, no spaces. */
  id: string;
  /** Product id from products.ts. */
  productId: string;
  batch: string;
  laboratory: string;
  /** Date tested, YYYY-MM-DD. */
  testedOn: string;
  /** Roasted beans and brewed coffee are different samples: never mix them in one report. */
  sample: { type: 'roasted-beans' } | { type: 'brewed-coffee'; recipe: string };
  /** Chlorogenic acids, total polyphenols, antioxidant activity, caffeine. */
  composition: Measurement[];
  safety: SafetyScreen[];
  /** Original report, saved in public/media/lab-reports/. */
  pdf: string;
};

export const labReports: LabReport[] = [];

export const reportsFor = (productId: string) => labReports.filter((r) => r.productId === productId);

/** What we intend to test. Descriptions only: these are not results. */
export const plannedTests = [
  {
    group: 'What’s in the coffee',
    tests: [
      { name: 'Chlorogenic acids', plain: 'The main family of polyphenols in coffee.', technical: 'Usually separated and measured by liquid chromatography (HPLC). Reported as mg per gram of coffee, or percent of dry weight.' },
      { name: 'Total polyphenols', plain: 'A broader count that includes chlorogenic acids and their relatives.', technical: 'Often a Folin–Ciocalteu assay, reported as mg gallic acid equivalents (GAE) per gram. Other substances can react too, so it is an estimate.' },
      { name: 'Antioxidant activity', plain: 'How strongly a sample reacts in a standard laboratory test.', technical: 'ORAC, ABTS, DPPH and FRAP are common. Each uses its own chemistry, so numbers from different tests can’t be compared. None of them measures an effect in the body.' },
      { name: 'Caffeine', plain: 'How much caffeine is in the beans.', technical: 'Usually measured by HPLC, in mg per gram or percent by weight.' },
    ],
  },
  {
    group: 'What shouldn’t be',
    tests: [
      { name: 'Mycotoxins', plain: 'Substances some molds can produce if coffee is stored or dried badly.', technical: 'Ochratoxin A is the one most often checked in coffee, usually in µg/kg.' },
      { name: 'Pesticides', plain: 'Residues left from growing.', technical: 'A multi-residue screen, typically by GC-MS/MS and LC-MS/MS. Reports list what was looked for and the limit for each.' },
      { name: 'Heavy metals', plain: 'Metals such as lead, cadmium, arsenic and mercury.', technical: 'Commonly measured by ICP-MS, in mg/kg or µg/kg.' },
    ],
  },
];
