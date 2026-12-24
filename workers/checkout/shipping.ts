/**
 * Shipping choices offered at checkout. Amounts are in cents.
 *
 * OWNER TO CONFIRM: leave `live` empty until real rates are decided. The
 * checkout function refuses to take a live order while it is empty.
 */
export type ShippingOption = { label: string; amount: number; minDays: number; maxDays: number };

export const countries = ['US'];

export const shipping: { live: ShippingOption[]; test: ShippingOption[] } = {
  live: [],
  test: [
    { label: 'TEST standard shipping', amount: 555, minDays: 3, maxDays: 5 },
    { label: 'TEST Houston pickup', amount: 0, minDays: 1, maxDays: 2 },
  ],
};
