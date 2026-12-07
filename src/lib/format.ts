const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });

export const price = (value: number | null | undefined) => (value == null ? 'Price on request' : inr.format(value));
