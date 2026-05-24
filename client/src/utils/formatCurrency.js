const formatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

/**
 * Format a number as full Indian Rupee currency string.
 * e.g. 150000 → '₹1,50,000'
 */
const formatCurrency = (amount) => formatter.format(amount);

/**
 * Format a number as a compact Indian currency string.
 * e.g. 10000000 → '₹1.0Cr'  |  500000 → '₹5.0L'  |  9999 → '₹9,999'
 */
export const formatCurrencyShort = (amount) => {
  if (amount >= 10_000_000) return `₹${(amount / 10_000_000).toFixed(1)}Cr`;
  if (amount >= 100_000)    return `₹${(amount / 100_000).toFixed(1)}L`;
  return formatCurrency(amount);
};

export default formatCurrency;
