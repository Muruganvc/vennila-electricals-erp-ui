import { Validators } from '@angular/forms';
import { DynamicFormField } from '../../shared/components/dynamic-form/dynamic-form.models';
import { DynamicTableColumn } from '../../shared/components/dynamic-table/dynamic-table.models';
import { selectedNumericOptionValidator } from '../../shared/utils/form-validators';
import { TEN_DIGIT_PHONE_NUMBER_PATTERN } from '../../shared/utils/phone-number';
import { MasterDefinition, MasterRecord } from './master-data.models';

const columns = (
  ...items: DynamicTableColumn<MasterRecord>[]
): readonly DynamicTableColumn<MasterRecord>[] => items;
const field = (
  name: string,
  label: string,
  type: DynamicFormField['type'],
  row: number,
  columns: number,
  options: Partial<DynamicFormField> = {},
): DynamicFormField => ({ name, label, type, row, columns, columnSpan: 1, ...options });
const phoneField = (
  name: string,
  label: string,
  row: number,
  columnCount: number,
): DynamicFormField =>
  field(name, label, 'tel', row, columnCount, {
    placeholder: '10-digit phone number',
    validators: [Validators.pattern(TEN_DIGIT_PHONE_NUMBER_PATTERN)],
    validationMessages: { pattern: 'Enter a 10-digit phone number.' },
  });
const activeField = field('status', 'Active', 'checkbox', 3, 2, { defaultValue: true });
const statusColumn: DynamicTableColumn<MasterRecord> = {
  key: 'status',
  label: 'Status',
  type: 'status',
  sortable: true,
  filterable: true,
};

export const MASTER_DEFINITIONS: Readonly<Record<string, MasterDefinition>> = {
  categories: {
    title: 'Product categories',
    singular: 'Category',
    endpoint: 'categories',
    permission: 'categories',
    columns: columns(
      { key: 'code', label: 'Code', sortable: true, filterable: true },
      { key: 'name', label: 'Category', sortable: true, filterable: true },
      { key: 'description', label: 'Description' },
      statusColumn,
    ),
    fields: [
      field('code', 'Category code', 'text', 1, 2, {
        required: true,
        validators: [Validators.maxLength(32)],
      }),
      field('name', 'Category name', 'text', 1, 2, {
        required: true,
        validators: [Validators.maxLength(100)],
      }),
      field('description', 'Description', 'textarea', 2, 1),
      activeField,
    ],
  },
  subcategories: {
    title: 'Subcategories',
    singular: 'Subcategory',
    endpoint: 'subcategories',
    permission: 'subcategories',
    columns: columns(
      { key: 'name', label: 'Subcategory', sortable: true, filterable: true },
      { key: 'categoryName', label: 'Category', sortable: true },
      { key: 'description', label: 'Description' },
      statusColumn,
    ),
    fields: [
      field('name', 'Subcategory name', 'text', 1, 2, { required: true }),
      field('categoryId', 'Parent category', 'autocomplete', 1, 2, {
        required: true,
        searchable: true,
        validators: [selectedNumericOptionValidator],
        validationMessages: { selectionRequired: 'Select a parent category from the list.' },
      }),
      field('description', 'Description', 'textarea', 2, 1),
      activeField,
    ],
  },
  brands: {
    title: 'Brands / Companies',
    singular: 'Brand',
    endpoint: 'brands',
    permission: 'brands',
    columns: columns(
      { key: 'name', label: 'Brand', sortable: true, filterable: true },
      { key: 'companyName', label: 'Company' },
      { key: 'contactNumber', label: 'Contact' },
      statusColumn,
    ),
    fields: [
      field('name', 'Brand name', 'text', 1, 2, { required: true }),
      field('companyName', 'Company name', 'text', 1, 2),
      phoneField('contactNumber', 'Contact number', 2, 2),
      field('categoryIds', 'Allowed categories', 'select', 2, 2, { multiple: true }),
      activeField,
    ],
  },
  units: {
    title: 'Units',
    singular: 'Unit',
    endpoint: 'units',
    permission: 'units',
    columns: columns(
      { key: 'name', label: 'Unit', sortable: true },
      { key: 'abbreviation', label: 'Abbreviation' },
      { key: 'decimalPlaces', label: 'Decimal places', type: 'number' },
      statusColumn,
    ),
    fields: [
      field('name', 'Unit name', 'text', 1, 2, { required: true }),
      field('abbreviation', 'Abbreviation', 'text', 1, 2, {
        required: true,
        validators: [Validators.maxLength(8)],
      }),
      field('decimalPlaces', 'Decimal places', 'number', 2, 2, {
        validators: [Validators.min(0), Validators.max(4)],
      }),
      activeField,
    ],
  },
  suppliers: {
    title: 'Suppliers',
    singular: 'Supplier',
    endpoint: 'suppliers',
    permission: 'suppliers',
    columns: columns(
      { key: 'code', label: 'Code', sortable: true },
      { key: 'name', label: 'Supplier', sortable: true, filterable: true },
      { key: 'gstNumber', label: 'GSTIN' },
      { key: 'phone', label: 'Phone' },
      { key: 'outstanding', label: 'Outstanding', type: 'currency', sortable: true },
      statusColumn,
    ),
    fields: [
      field('code', 'Supplier code', 'text', 1, 2, { required: true }),
      field('name', 'Supplier name', 'text', 1, 2, { required: true }),
      phoneField('phone', 'Phone', 2, 3),
      field('email', 'Email', 'text', 2, 3, {
        validators: [Validators.email],
      }),
      field('gstNumber', 'GSTIN', 'text', 2, 3, {
        validators: [Validators.pattern(/^[0-9A-Z]{15}$/)],
      }),
      field('address', 'Address', 'textarea', 3, 1),
      { ...activeField, row: 4 },
    ],
  },
  customers: {
    title: 'Customers',
    singular: 'Customer',
    endpoint: 'customers',
    permission: 'customers',
    columns: columns(
      { key: 'code', label: 'Code', sortable: true },
      { key: 'name', label: 'Customer', sortable: true, filterable: true },
      { key: 'gstNumber', label: 'GSTIN' },
      { key: 'phone', label: 'Phone' },
      { key: 'outstanding', label: 'Outstanding', type: 'currency', sortable: true },
      statusColumn,
    ),
    fields: [
      field('code', 'Customer code', 'text', 1, 2, { required: true }),
      field('name', 'Customer name', 'text', 1, 2, { required: true }),
      phoneField('phone', 'Phone', 2, 3),
      field('email', 'Email', 'text', 2, 3, {
        validators: [Validators.email],
      }),
      field('gstNumber', 'GSTIN', 'text', 2, 3, {
        validators: [Validators.pattern(/^[0-9A-Z]{15}$/)],
      }),
      field('address', 'Address', 'textarea', 3, 1),
      { ...activeField, row: 4 },
    ],
  },
  'tax-gst': {
    title: 'Tax / GST',
    singular: 'Tax rate',
    endpoint: 'tax-rates',
    permission: 'tax',
    columns: columns(
      { key: 'name', label: 'Rate name', sortable: true },
      { key: 'hsnCode', label: 'HSN code', sortable: true },
      { key: 'percentage', label: 'GST %', type: 'number', sortable: true },
      { key: 'effectiveFrom', label: 'Effective from', type: 'date' },
      statusColumn,
    ),
    fields: [
      field('name', 'Rate name', 'text', 1, 2, { required: true }),
      field('hsnCode', 'HSN / SAC code', 'text', 1, 2, { required: true }),
      field('percentage', 'GST percentage', 'number', 2, 2, {
        required: true,
        validators: [Validators.min(0), Validators.max(100)],
      }),
      field('effectiveFrom', 'Effective from', 'date', 2, 2, { required: true }),
      activeField,
    ],
  },
  employees: {
    title: 'Employees',
    singular: 'Employee',
    endpoint: 'employees',
    permission: 'employees',
    allowDelete: false,
    columns: columns(
      { key: 'employeeCode', label: 'Employee code', sortable: true, filterable: true },
      { key: 'name', label: 'Employee', sortable: true, filterable: true },
      { key: 'department', label: 'Department', sortable: true, filterable: true },
      { key: 'designation', label: 'Designation' },
      { key: 'email', label: 'Email' },
      { key: 'userId', label: 'Login user ID', type: 'number' },
      statusColumn,
    ),
    fields: [
      field('employeeCode', 'Employee code', 'text', 1, 2, {
        required: true,
        validators: [Validators.maxLength(40)],
      }),
      field('name', 'Employee name', 'text', 1, 2, {
        required: true,
        validators: [Validators.maxLength(200)],
      }),
      field('department', 'Department', 'text', 2, 2, { validators: [Validators.maxLength(120)] }),
      field('designation', 'Designation', 'text', 2, 2, { validators: [Validators.maxLength(120)] }),
      field('email', 'Email', 'text', 3, 2, {
        validators: [Validators.email, Validators.maxLength(320)],
      }),
      phoneField('phone', 'Phone', 3, 2),
      field('userId', 'Linked login account (optional)', 'autocomplete', 4, 2, {
        searchable: true,
        validators: [selectedNumericOptionValidator],
        validationMessages: { selectionRequired: 'Select an account from the list.' },
      }),
      field('joinedOn', 'Joining date', 'date', 4, 2),
      { ...activeField, row: 5 },
    ],
  },
  'leave-types': {
    title: 'Leave types',
    singular: 'Leave type',
    endpoint: 'leave-types',
    permission: 'leave-types',
    allowDelete: false,
    columns: columns(
      { key: 'code', label: 'Code', sortable: true, filterable: true },
      { key: 'name', label: 'Leave type', sortable: true, filterable: true },
      statusColumn,
    ),
    fields: [
      field('code', 'Code', 'text', 1, 2, {
        required: true,
        validators: [Validators.maxLength(40)],
      }),
      field('name', 'Leave type name', 'text', 1, 2, {
        required: true,
        validators: [Validators.maxLength(100)],
      }),
      { ...activeField, row: 2 },
    ],
  },
};
