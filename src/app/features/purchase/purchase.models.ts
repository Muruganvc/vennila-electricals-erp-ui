import { PageResponse } from '../../core/models/api.models';

export interface PurchaseLineRequest {
  productId: number;
  quantity: number;
  purchaseRate: number;
  discountPercentage: number;
  gstPercentage: number;
}

export interface PurchaseInvoiceRequest {
  supplierId: number;
  invoiceDate: string;
  supplierInvoiceNumber: string;
  lines: PurchaseLineRequest[];
  paidAmount: number;
  paymentMethod: 'Cash' | 'UPI' | 'Card' | 'Bank Transfer' | 'Credit';
  notes?: string;
}

export interface PurchaseInvoice {
  id: number;
  invoiceNumber: string;
  supplierInvoiceNumber: string;
  supplierName: string;
  invoiceDate: string;
  totalAmount: number;
  paidAmount: number;
  balanceAmount: number;
  paymentStatus: 'Paid' | 'Partial' | 'Unpaid';
}

export interface PurchasePaymentRequest {
  supplierId: number;
  purchaseId: number;
  amount: number;
  method: PurchaseInvoiceRequest['paymentMethod'];
  paidAt: string;
}
export interface PurchaseReturnRequest {
  purchaseId: number;
  lines: Array<{ productId: number; quantity: number; reason: string }>;
}
export type PurchaseInvoicePage = PageResponse<PurchaseInvoice>;
