/**
 * Independent laboratory results.
 *
 * `labReports` IS EMPTY BECAUSE NO COFFEE HAS BEEN TESTED YET. Add a report only
 * when you have the laboratory's own document in hand, and copy its numbers
 * exactly. Once one is added, the Why Woodfox page swaps "coming soon" for the
 * results, and the matching product page links to it.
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
