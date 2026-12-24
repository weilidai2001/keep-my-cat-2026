const format = new Intl.NumberFormat('en-GB', { maximumFractionDigits: 0 });

/** 3500 becomes £3,500. */
export const money = (amount: number): string => `£${format.format(amount)}`;
