import { PageResponse } from '../../core/models/api.models';

export type PaymentMethod = 'Cash' | 'UPI' | 'Card' | 'Bank Transfer' | 'Credit';

export interface SalesLineRequest {
  productId: number | null;
  productName?: string;
  quantityUnit?: string;
  quantity: number;
  sellingPrice: number;
  discountPercentage: number;
  gstPercentage: number;
}

export interface SalesInvoiceRequest {
  customerId: number | null;
  invoiceDate: string;
  lines: SalesLineRequest[];
  paidAmount: number;
  paymentMethod: PaymentMethod;
  notes?: string;
  customerName?: string | null;
  customerPhone?: string | null;
  customerEmail?: string | null;
  customerAddress?: string | null;
}

export interface SalesInvoice {
  id: number;
  invoiceNumber: string;
  customerName: string;
  invoiceDate: string;
  subtotal: number;
  taxAmount: number;
  totalAmount: number;
  paidAmount: number;
  balanceAmount: number;
  paymentStatus: 'Paid' | 'Partial' | 'Unpaid';
}

export interface SalesPaymentRequest {
  customerId: number;
  salesId: number;
  amount: number;
  method: PaymentMethod;
  paidAt: string;
}
export interface SalesReturnRequest {
  salesId: number;
  lines: Array<{ productId: number; quantity: number; reason: string }>;
}
export type SalesInvoicePage = PageResponse<SalesInvoice>;
