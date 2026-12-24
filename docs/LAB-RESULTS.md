# Adding laboratory results

The Lab Results page says "Independent testing in development" until the first report is added to
`src/data/labResults.ts`. Then it switches over by itself, and the product page links to the report.

1. Get the laboratory's own PDF. Never add a number that isn't on it.
2. Save it in `public/media/lab-reports/`, for example `single-origin-b001.pdf`.
3. Add an entry to `labReports`. The comments in that file explain every field.
4. Copy values, units and method names exactly as printed. Use `null` for "not detected".
5. Say whether the sample was `roasted-beans` or `brewed-coffee`. If the lab tested both, add two entries.
6. Run `npm run dev` and compare the page with the PDF line by line.

Scientific statements on the Why Woodfox page need a source in `src/data/science.ts`.
Don't use results to suggest the coffee treats, prevents or cures anything.
