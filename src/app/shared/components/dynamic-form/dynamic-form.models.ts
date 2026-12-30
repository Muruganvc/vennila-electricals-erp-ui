import { ValidatorFn } from '@angular/forms';
import { Observable } from 'rxjs';

export type DynamicFieldType =
  | 'text'
  | 'password'
  | 'number'
  | 'tel'
  | 'date'
  | 'textarea'
  | 'select'
  | 'autocomplete'
  | 'checkbox'
  | 'radio'
  | 'file';

export interface DynamicFormOption {
  label: string;
  value: string | number | boolean;
}

export interface DynamicFormField {
  name: string;
  label: string;
  type: DynamicFieldType;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  readonly?: boolean;
  validators?: ValidatorFn[];
  validationMessages?: Record<string, string>;
  options?: readonly DynamicFormOption[];
  options$?: Observable<readonly DynamicFormOption[]>;
  multiple?: boolean;
  searchable?: boolean;
  accept?: string;
  rows?: number;
  defaultValue?: unknown;
  clearOnChange?: readonly string[];
  row: number;
  columns: number;
  columnSpan: number;
  visibleWhen?: (values: Readonly<Record<string, unknown>>) => boolean;
}

export interface DynamicFormRow {
  row: number;
  columns: number;
  fields: DynamicFormField[];
}
