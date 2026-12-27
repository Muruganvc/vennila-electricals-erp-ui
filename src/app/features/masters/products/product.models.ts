import { PageResponse } from '../../../core/models/api.models';

export interface Product {
  id: number;
  productCode: string;
  barcode?: string;
  productName: string;
  categoryName: string;
  categoryId: number;
  brandName?: string;
  brandId?: number;
  unitName: string;
  unitId: number;
  hsnCode?: string;
  gstPercentage: number;
  mrp: number;
  purchasePrice: number;
  sellingPrice: number;
  wholesalePrice?: number;
  openingStock: number;
  currentStock: number;
  minimumStock: number;
  maximumStock: number | null;
  description?: string;
  rackLocation?: string;
  imageUrl?: string;
  status: 'Active' | 'Inactive';
}

export interface ProductRequest {
  productCode: string;
  barcode: string | null;
  productName: string;
  categoryId: number;
  brandId: number | null;
  unitId: number;
  description: string | null;
  hsnCode: string | null;
  gstPercentage: number;
  mrp: number;
  purchasePrice: number;
  sellingPrice: number;
  wholesalePrice: number | null;
  openingStock: number;
  minimumStock: number;
  maximumStock: number | null;
  rackLocation: string | null;
  status: 'Active' | 'Inactive';
}

export type ProductPage = PageResponse<Product>;
