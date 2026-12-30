export type DateTimeZone = 'local' | 'UTC';

export function formatUiDate(
  value: string | Date | null | undefined,
  timeZone: DateTimeZone = 'local',
): string {
  if (value === null || value === undefined || value === '') return '';

  if (typeof value === 'string') {
    const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
    if (dateOnly) {
      const [, year, month, day] = dateOnly;
      const parsed = new Date(Number(year), Number(month) - 1, Number(day));
      if (
        parsed.getFullYear() === Number(year) &&
        parsed.getMonth() === Number(month) - 1 &&
        parsed.getDate() === Number(day)
      ) {
        return `${day}-${month}-${year}`;
      }
    }

    if (!/[T ]\d{2}:\d{2}/.test(value)) return formatDateOnly(value, timeZone);
  }

  return formatUiDateTime(value, timeZone);
}

export function formatUiDateTime(value: string | Date, timeZone: DateTimeZone = 'local'): string {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);

  const utc = timeZone === 'UTC';
  const year = utc ? date.getUTCFullYear() : date.getFullYear();
  const month = (utc ? date.getUTCMonth() : date.getMonth()) + 1;
  const day = utc ? date.getUTCDate() : date.getDate();
  const hours = utc ? date.getUTCHours() : date.getHours();
  const minutes = utc ? date.getUTCMinutes() : date.getMinutes();
  const seconds = utc ? date.getUTCSeconds() : date.getSeconds();
  return `${pad(day)}-${pad(month)}-${year} ${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
}

function formatDateOnly(value: string, timeZone: DateTimeZone): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  const utc = timeZone === 'UTC';
  const year = utc ? date.getUTCFullYear() : date.getFullYear();
  const month = (utc ? date.getUTCMonth() : date.getMonth()) + 1;
  const day = utc ? date.getUTCDate() : date.getDate();
  return `${pad(day)}-${pad(month)}-${year}`;
}

function pad(value: number): string {
  return String(value).padStart(2, '0');
}
