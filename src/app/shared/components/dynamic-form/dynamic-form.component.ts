import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnChanges,
  OnInit,
  SimpleChanges,
  computed,
  inject,
  input,
  output,
  signal,
  ViewChild,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  FormControl,
  FormGroupDirective,
  FormRecord,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatNativeDateModule } from '@angular/material/core';
import { MatRadioModule } from '@angular/material/radio';
import { MatSelectModule } from '@angular/material/select';
import { PhoneDigitsOnlyDirective } from '../../directives/phone-digits-only.directive';
import { DynamicFormField, DynamicFormOption, DynamicFormRow } from './dynamic-form.models';
import { sanitizePhoneNumber } from '../../utils/phone-number';

@Component({
  selector: 'app-dynamic-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatAutocompleteModule,
    MatButtonModule,
    MatCheckboxModule,
    MatDatepickerModule,
    MatFormFieldModule,
    MatInputModule,
    MatNativeDateModule,
    MatRadioModule,
    MatSelectModule,
    PhoneDigitsOnlyDirective,
  ],
  templateUrl: './dynamic-form.component.html',
  styleUrl: './dynamic-form.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DynamicFormComponent implements OnChanges, OnInit {
  readonly fields = input.required<readonly DynamicFormField[]>();
  readonly initialValue = input<Record<string, unknown>>({});
  readonly mode = input<'add' | 'edit'>('add');
  readonly readonlyMode = input(false);
  readonly submitLabel = input<string>();
  readonly resetRequest = input(0);
  readonly showCancelButton = input(true);
  readonly showSubmitButton = input(true);
  readonly submitted = output<Record<string, unknown>>();
  readonly valueChanged = output<Record<string, unknown>>();
  readonly cancelled = output<void>();

  readonly form = new FormRecord<FormControl<unknown>>({});
  readonly values = signal<Record<string, unknown>>({});
  readonly rows = computed<DynamicFormRow[]>(() => {
    const grouped = new Map<number, DynamicFormRow>();
    for (const field of this.fields()) {
      let group = grouped.get(field.row);
      if (!group) {
        group = { row: field.row, columns: Math.max(1, field.columns), fields: [] };
        grouped.set(field.row, group);
      }
      if (group.columns !== field.columns) {
        throw new Error(`Dynamic form row ${field.row} must use one consistent columns value.`);
      }
      if (field.columnSpan < 1 || field.columnSpan > group.columns) {
        throw new Error(
          `Dynamic form field "${field.name}" has a columnSpan outside its row grid.`,
        );
      }
      group.fields.push(field);
    }
    return [...grouped.values()].sort((left, right) => left.row - right.row);
  });

  private readonly destroyRef = inject(DestroyRef);
  private previousValues: Record<string, unknown> = {};
  private previousInitialValue: Record<string, unknown> | null = null;
  @ViewChild(FormGroupDirective) private formDirective?: FormGroupDirective;

  ngOnChanges(changes: SimpleChanges): void {
    const initialValueChanged =
      changes['initialValue'] &&
      this.previousInitialValue !== null &&
      !this.valuesEqual(this.previousInitialValue, this.initialValue());
    this.previousInitialValue = this.initialValue();

    if (changes['fields'] || changes['readonlyMode']) {
      this.syncFormControls();
      this.syncConditionalFields();
      this.previousValues = this.form.getRawValue();
    }
    if (initialValueChanged) this.resetForm();
    if (changes['resetRequest'] && !changes['resetRequest'].firstChange) {
      this.resetForm();
    }
  }

  ngOnInit(): void {
    this.syncFormControls();
    this.syncConditionalFields();
    this.values.set(this.form.getRawValue());
    this.previousValues = this.form.getRawValue();
    this.form.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      const currentValues = this.form.getRawValue();
      for (const field of this.fields()) {
        if (
          field.clearOnChange?.length &&
          !Object.is(this.previousValues[field.name], currentValues[field.name])
        ) {
          for (const name of field.clearOnChange)
            this.form.controls[name]?.reset(null, { emitEvent: false });
        }
      }
      this.syncConditionalFields();
      const updatedValues = this.form.getRawValue();
      this.values.set(updatedValues);
      this.previousValues = updatedValues;
      this.valueChanged.emit(updatedValues);
    });
  }

  isVisible = (field: DynamicFormField): boolean => {
    return field.visibleWhen?.(this.values()) ?? true;
  };

  errorMessage = (field: DynamicFormField): string => {
    const control = this.form.controls[field.name];
    if (!control?.errors || !control.touched) return '';
    const firstError = Object.keys(control.errors)[0];
    return (
      field.validationMessages?.[firstError] ??
      (firstError === 'required' ? `${field.label} is required.` : `${field.label} is invalid.`)
    );
  };

  displayOption =
    (
      options: readonly DynamicFormOption[],
      field: DynamicFormField,
    ): ((value: unknown) => string) =>
    (value) => {
      if (value === null || value === undefined || value === '') return '';
      const option = options.find((item) => String(item.value) === String(value));
      if (option) return option.label;

      const nameField =
        field.name === 'brandId'
          ? 'brandName'
          : field.name === 'categoryId'
            ? 'categoryName'
            : null;
      const existingName = nameField ? this.initialValue()[nameField] : null;
      return typeof existingName === 'string' && existingName.trim() ? existingName : String(value);
    };

  filterOptions = (
    field: DynamicFormField,
    options: readonly DynamicFormOption[],
    value: unknown = this.values()[field.name],
  ): readonly DynamicFormOption[] => {
    if (!field.searchable || typeof value !== 'string') return options;
    const query = value.trim().toLocaleLowerCase();
    if (!query) return options;

    const normalize = (text: string): string => text.toLocaleLowerCase().replace(/[^a-z0-9]+/g, '');
    const compactQuery = normalize(query);
    const terms = query.split(/[^a-z0-9]+/).filter(Boolean);
    return options.filter((option) => {
      const compactLabel = normalize(option.label);
      const containsReorderedQuery =
        compactQuery.length >= 4 &&
        [...new Set(compactQuery)].every(
          (character) =>
            compactLabel.split(character).length - 1 >= compactQuery.split(character).length - 1,
        );
      return (
        (compactQuery.length > 0 && compactLabel.includes(compactQuery)) ||
        containsReorderedQuery ||
        (terms.length > 0 && terms.every((term) => compactLabel.includes(normalize(term))))
      );
    });
  };

  setFile = (event: Event, fieldName: string): void => {
    const file = (event.target as HTMLInputElement).files?.item(0) ?? null;
    this.form.controls[fieldName].setValue(file);
    this.form.controls[fieldName].markAsTouched();
  };

  sanitizePhoneInput = (event: Event, fieldName: string): void => {
    const input = event.target as HTMLInputElement;
    const phone = sanitizePhoneNumber(input.value);
    if (input.value === phone) return;
    input.value = phone;
    this.form.controls[fieldName].setValue(phone);
  };

  submit = (): void => {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    const values = this.form.getRawValue();
    for (const field of this.fields()) {
      let value = values[field.name];
      if (
        field.type === 'autocomplete' &&
        typeof value === 'string' &&
        /^\d+$/.test(value.trim())
      ) {
        value = Number(value);
        values[field.name] = value;
      }
      if (field.type === 'date' && value instanceof Date)
        values[field.name] = this.formatDateValue(value);
    }
    this.submitted.emit(values);
  };

  cancel = (): void => {
    this.resetForm();
    this.cancelled.emit();
  };

  private parseDateValue = (value: unknown): unknown => {
    if (typeof value !== 'string') return value;
    const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
    if (!match) return value;
    const [, year, month, day] = match;
    const date = new Date(Number(year), Number(month) - 1, Number(day));
    return date.getFullYear() === Number(year) &&
      date.getMonth() === Number(month) - 1 &&
      date.getDate() === Number(day)
      ? date
      : null;
  };

  private formatDateValue = (date: Date): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  private valuesEqual = (left: unknown, right: unknown): boolean => {
    if (Object.is(left, right)) return true;
    if (left instanceof Date && right instanceof Date)
      return left.getTime() === right.getTime();
    if (Array.isArray(left) && Array.isArray(right))
      return (
        left.length === right.length &&
        left.every((value, index) => this.valuesEqual(value, right[index]))
      );
    if (
      left !== null &&
      right !== null &&
      typeof left === 'object' &&
      typeof right === 'object'
    ) {
      const leftRecord = left as Record<string, unknown>;
      const rightRecord = right as Record<string, unknown>;
      const leftKeys = Object.keys(leftRecord);
      const rightKeys = Object.keys(rightRecord);
      return (
        leftKeys.length === rightKeys.length &&
        leftKeys.every(
          (key) =>
            Object.prototype.hasOwnProperty.call(rightRecord, key) &&
            this.valuesEqual(leftRecord[key], rightRecord[key]),
        )
      );
    }
    return false;
  };

  private syncFormControls = (): void => {
    const fields = this.fields();
    const fieldNames = new Set(fields.map((field) => field.name));
    for (const name of Object.keys(this.form.controls)) {
      if (!fieldNames.has(name)) this.form.removeControl(name);
    }

    for (const field of fields) {
      const validators = [...(field.validators ?? [])];
      if (field.required) validators.push(Validators.required);
      const disabled = field.disabled || this.readonlyMode();
      const control = this.form.controls[field.name];
      if (!control) {
        const initialValue = this.initialValue()[field.name] ?? field.defaultValue ?? null;
        this.form.addControl(
          field.name,
          new FormControl<unknown>(
            {
              value: field.type === 'date' ? this.parseDateValue(initialValue) : initialValue,
              disabled,
            },
            { validators },
          ),
        );
        continue;
      }

      control.setValidators(validators);
      if (disabled && control.enabled) control.disable({ emitEvent: false });
      else if (!disabled && control.disabled) control.enable({ emitEvent: false });
      control.updateValueAndValidity({ emitEvent: false });
    }
    this.values.set(this.form.getRawValue());
  };

  private syncConditionalFields = (): void => {
    const currentValues = this.form.getRawValue();
    for (const field of this.fields()) {
      if (!field.visibleWhen) continue;
      const control = this.form.controls[field.name];
      const visible = field.visibleWhen(currentValues);
      if (!visible && control.enabled) {
        control.reset(null, { emitEvent: false });
        control.disable({ emitEvent: false });
      } else if (visible && control.disabled && !field.disabled && !this.readonlyMode()) {
        control.enable({ emitEvent: false });
      }
    }
  };

  private resetForm = (): void => {
    const resetValue: Record<string, unknown> = {};
    for (const field of this.fields()) {
      const initialValue = this.initialValue()[field.name] ?? field.defaultValue ?? null;
      resetValue[field.name] =
        field.type === 'date' ? this.parseDateValue(initialValue) : initialValue;
    }

    if (this.formDirective) this.formDirective.resetForm(resetValue, { emitEvent: false });
    else this.form.reset(resetValue, { emitEvent: false });

    for (const field of this.fields()) {
      const control = this.form.controls[field.name];
      if (!control) continue;
      if (field.disabled || this.readonlyMode()) control.disable({ emitEvent: false });
      else control.enable({ emitEvent: false });
    }
    this.syncConditionalFields();
    const value = this.form.getRawValue();
    this.values.set(value);
    this.previousValues = value;
    this.valueChanged.emit(value);
  };
}
