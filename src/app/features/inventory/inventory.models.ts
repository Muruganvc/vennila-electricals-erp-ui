import { PageResponse } from '../../core/models/api.models';

export interface StockRecord {
  productId: number;
  productCode: string;
  productName: string;
  categoryName: string;
  unitName: string;
  currentStock: number;
  minimumStock: number;
  maximumStock: number | null;
  stockValue: number;
}

export interface StockMovement {
  id: number;
  productId: number;
  productName: string;
  movementType:
    | 'Opening'
    | 'Purchase'
    | 'Sale'
    | 'Adjustment'
    | 'Transfer In'
    | 'Transfer Out'
    | 'Sales Return'
    | 'Purchase Return';
  quantityIn: number;
  quantityOut: number;
  balanceAfter: number;
  reference: string;
  occurredAt: string;
  note?: string;
}

export interface StockAdjustmentRequest {
  productId: number;
  quantityDelta: number;
  reason: string;
}
export interface StockTransferRequest {
  productId: number;
  fromLocationId: number;
  toLocationId: number;
  quantity: number;
  note?: string;
}
export type StockPage = PageResponse<StockRecord>;
export type StockMovementPage = PageResponse<StockMovement>;
