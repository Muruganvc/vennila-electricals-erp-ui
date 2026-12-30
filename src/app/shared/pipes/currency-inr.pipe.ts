import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'currencyInr', standalone: true, pure: true })
export class CurrencyInrPipe implements PipeTransform {
  private readonly formatter = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  });
  transform = (value: number | null | undefined): string => {
    return value === null || value === undefined || Number.isNaN(value)
      ? '—'
      : this.formatter.format(value);
  };
}
