import { ValidatorFn } from '@angular/forms';

export const selectedNumericOptionValidator: ValidatorFn = (control) => {
  const value = control.value;
  if (value === null || value === undefined || value === '') return null;
  if (typeof value === 'string' && /^\d+$/.test(value.trim())) {
    const numericValue = Number(value);
    return Number.isSafeInteger(numericValue) && numericValue > 0
      ? null
      : { selectionRequired: true };
  }
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0
    ? null
    : { selectionRequired: true };
};
