import { PageResponse } from '../../core/models/api.models';

export interface StorefrontProduct {
  id: number;
  productCode: string;
  productName: string;
  brandName: string | null;
  companyName: string | null;
  description: string | null;
  sellingPrice: number;
  gstPercentage: number;
  isAvailable: boolean;
  imageUrl: string | null;
}

export interface GuestOrderLineInput {
  productId: number;
  quantity: number;
}

export interface CreateGuestOrderRequest {
  customerName: string;
  customerPhone: string;
  lines: GuestOrderLineInput[];
}

export interface GuestOrderReceipt {
  id: number;
  orderNumber: string;
  totalAmount: number;
}

export interface GuestOrderLine {
  productId: number;
  productName: string;
  quantity: number;
  sellingPrice: number;
  lineTotal: number;
}

export interface GuestOrder {
  id: number;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  status: 'Pending' | 'Reviewed';
  createdAt: string;
  totalAmount: number;
  lines: GuestOrderLine[];
}

export type GuestOrderPage = PageResponse<GuestOrder>;
