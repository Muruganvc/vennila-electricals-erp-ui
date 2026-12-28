import { ValidatorFn } from '@angular/forms';

export const selectedNumericOptionValidator: ValidatorFn = (control) => {
  const value = control.value;
  if (value === null || value === undefined || value === '') return null;
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0
    ? null
    : { selectionRequired: true };
};
