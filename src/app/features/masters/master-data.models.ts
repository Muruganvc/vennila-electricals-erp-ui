import { DynamicFormField } from '../../shared/components/dynamic-form/dynamic-form.models';
import { DynamicTableColumn } from '../../shared/components/dynamic-table/dynamic-table.models';

export type MasterRecord = Record<string, unknown> & { id: number; status?: string };

export interface MasterDefinition {
  title: string;
  singular: string;
  endpoint: string;
  permission: string;
  allowDelete?: boolean;
  columns: readonly DynamicTableColumn<MasterRecord>[];
  fields: readonly DynamicFormField[];
}
