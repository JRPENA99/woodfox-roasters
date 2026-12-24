/** The cart's rules. Run with `npm test`. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { products } from '../src/data/products.ts';
import { withTestPrices } from '../src/data/testPrices.ts';
import { canAdd, changeQty, count, isValidLine, keyOf, mergeLine, sizeProblem, subtotal, type Line } from '../src/lib/cart-lines.ts';

const sample = withTestPrices(products);
const line: Line = { id: 'coffee-01', size: '12oz', grind: 'whole', qty: 1 };
const add = (lines: Line[], l: Partial<Line>) => mergeLine(lines, { ...line, ...l }).lines;

test('same choice adds up; a different size or grind is a separate line', () => {
  let c = add([], {});
  c = add(c, { qty: 2 });
  c = add(c, { size: '2lb' });
  c = add(c, { grind: 'espresso' });
  assert.deepEqual(c.map((l) => l.qty), [3, 1, 1]);
  assert.equal(count(c), 5);
});

test('quantities stay from 1 to 20, and zero removes', () => {
  const r = mergeLine([{ ...line, qty: 19 }], { ...line, qty: 5 });
  assert.equal(r.lines[0].qty, 20);
  assert.equal(r.added, 1);
  assert.equal(changeQty(r.lines, keyOf(line), 99)[0].qty, 20);
  assert.equal(changeQty(r.lines, keyOf(line), 0).length, 0);
});

test('total appears only when every item has an approved price', () => {
  assert.equal(subtotal([{ ...line, qty: 2 }], sample), 2222);
  assert.equal(subtotal([line], products), null);
  assert.equal(subtotal([line, { ...line, id: 'coffee-03' }], sample), null);
});

test('coming-soon coffee can be saved before launch, but not once the shop is open', () => {
  const soon = sample.find((p) => p.id === 'coffee-03')!;
  assert.equal(canAdd(soon, soon.sizes[0], 'prelaunch'), true);
  assert.equal(canAdd(soon, soon.sizes[0], 'test'), false);
  assert.equal(canAdd(soon, soon.sizes[0], 'live'), false);
});

test('unavailable, sold-out and unsupported choices are refused', () => {
  const [one, two] = sample;
  assert.equal(sizeProblem(one, one.sizes[2]), 'Unavailable');
  assert.equal(sizeProblem(two, two.sizes[1]), 'Sold out');
  for (const bad of [{ size: '5lb' }, { id: 'coffee-02', size: '2lb' }, { id: 'coffee-02', grind: 'espresso' }, { id: 'x' }, { qty: 0 }, { qty: 21 }, { qty: 1.5 }])
    assert.equal(isValidLine({ ...line, ...bad }, sample, 'test'), false, JSON.stringify(bad));
  assert.equal(isValidLine(null as unknown as Line, sample, 'test'), false);
});
