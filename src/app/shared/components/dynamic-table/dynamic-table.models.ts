import { TemplateRef } from '@angular/core';

export type DynamicTableValueType = 'text' | 'status' | 'date' | 'currency' | 'number';
export type RowAction = 'view' | 'print' | 'edit' | 'delete' | 'history' | 'reset-password' | 'whatsapp';

export interface DynamicTableColumn<T extends object = Record<string, unknown>> {
  key: keyof T & string;
  label: string;
  sortable?: boolean;
  filterable?: boolean;
  visible?: boolean;
  type?: DynamicTableValueType;
  template?: TemplateRef<{ $implicit: T; value: unknown }>;
}

export interface DynamicTableQuery {
  page: number;
  pageSize: number;
  sortBy?: string;
  sortDirection?: 'asc' | 'desc';
  search?: string;
  suppressLoading?: boolean;
  filters?: Record<string, string>;
}

export interface DynamicTableAction<T extends object> {
  action: RowAction;
  row: T;
}
