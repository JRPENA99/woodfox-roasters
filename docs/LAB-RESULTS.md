# Adding laboratory results

The Why Woodfox page says "Independent testing coming soon" until the first report is added to
`src/data/labResults.ts`. Then it shows the results by itself, and the product page links to the report.

1. Get the laboratory's own PDF. Never add a number that isn't on it.
2. Save it in `public/media/lab-reports/`, for example `single-origin-b001.pdf`.
3. Add an entry to `labReports`. The comments in that file explain every field.
4. Copy values, units and method names exactly as printed. Use `null` for "not detected".
5. Say whether the sample was `roasted-beans` or `brewed-coffee`. If the lab tested both, add two entries.
6. Run `npm run dev` and compare the page with the PDF line by line.

Keep scientific statements on the site general unless you have a reliable source for them.
Don't use results to suggest the coffee treats, prevents or cures anything.
