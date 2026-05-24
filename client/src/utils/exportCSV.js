/**
 * Export an array of objects to a CSV file download.
 * @param {Object[]} data     - Array of flat objects (same keys on each row)
 * @param {string}   filename - Download filename without extension (default: 'export')
 */
const exportCSV = (data, filename = 'export') => {
  if (!data || data.length === 0) return;

  const headers = Object.keys(data[0]);

  const escapeValue = (val) => {
    const str = val === null || val === undefined ? '' : String(val);
    // Wrap in double-quotes if value contains a comma, quote, or newline
    return str.includes(',') || str.includes('"') || str.includes('\n')
      ? `"${str.replace(/"/g, '""')}"`
      : str;
  };

  const rows = data.map((row) =>
    headers.map((key) => escapeValue(row[key])).join(',')
  );

  const csvString = [headers.join(','), ...rows].join('\n');

  const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
  const url  = URL.createObjectURL(blob);

  const anchor      = document.createElement('a');
  anchor.href       = url;
  anchor.download   = `${filename}.csv`;
  anchor.style.display = 'none';

  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);

  URL.revokeObjectURL(url);
};

export default exportCSV;
