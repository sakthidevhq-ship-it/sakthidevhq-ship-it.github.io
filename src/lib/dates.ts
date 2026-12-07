// Dates in content files are plain days (2026-10-06), which parse as UTC
// midnight. Formatting in UTC keeps them on the day that was written.
const fmt = (options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', ...options });

const long = fmt({ day: 'numeric', month: 'short', year: 'numeric' });
const short = fmt({ day: 'numeric', month: 'short' });

export const formatDate = (date: Date) => long.format(date);
export const formatDay = (date: Date) => short.format(date);
export const isoDate = (date: Date) => date.toISOString().slice(0, 10);
