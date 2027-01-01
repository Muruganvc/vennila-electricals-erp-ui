import { Injectable } from '@angular/core';
import { Capacitor, registerPlugin } from '@capacitor/core';
import { CompanyProfile } from '../../core/services/company-profile.service';
import { formatUiDate } from '../utils/date-format';

interface NativeReceiptPrintPlugin {
  print(options: { html: string; jobName: string }): Promise<void>;
}

const nativeReceiptPrint = registerPlugin<NativeReceiptPrintPlugin>('ReceiptPrint');

export interface ThermalReceiptItem {
  name: string;
  quantity: number;
  quantityUnit?: string;
  unitPrice: number;
  discountPercentage: number;
  gstPercentage: number;
  taxAmount?: number;
}

interface ThermalReceiptBase {
  invoiceNumber: string;
  invoiceDate: string;
  items: readonly ThermalReceiptItem[];
  subtotal: number;
  discountTotal: number;
  taxTotal: number;
  total: number;
  paid: number;
  balance: number;
  paymentMethod?: string;
}

export interface ThermalSalesReceipt extends ThermalReceiptBase {
  customerName?: string;
  customerPhone?: string;
}

export interface ThermalPurchaseReceipt extends ThermalReceiptBase {
  supplierInvoiceNumber: string;
  supplierName?: string;
  supplierCode?: string;
  supplierAddress?: string;
  supplierPhone?: string;
  supplierEmail?: string;
  supplierGstin?: string;
}

@Injectable({ providedIn: 'root' })
export class ThermalReceiptPrintService {
  readonly isNativeApp = Capacitor.isNativePlatform();

  openWindow = (): Window | null => {
    if (this.isNativeApp) return null;
    return window.open('', '_blank', 'popup,width=420,height=720');
  };

  print = (
    target: Window | null,
    company: CompanyProfile,
    receipt: ThermalSalesReceipt | ThermalPurchaseReceipt,
  ): void => {
    const isPurchase = 'supplierInvoiceNumber' in receipt;
    const width = company.receiptPaperWidth === '58mm' ? '58mm' : '80mm';
    const bodyWidth = width === '58mm' ? '52mm' : '74mm';
    const safeItems = receipt.items
      .map((item) => {
        const base = item.quantity * item.unitPrice;
        const discount = (base * item.discountPercentage) / 100;
        const taxable = base - discount;
        const tax = item.taxAmount ?? (taxable * item.gstPercentage) / 100;
        const total = taxable + tax;
        return `<tr><td colspan="3" class="item-name">${this.escape(item.name)}</td></tr><tr><td class="item-price">${this.quantity(item.quantity)}${item.quantityUnit ? ` ${this.escape(item.quantityUnit)}` : ''} × ${this.money(item.unitPrice)}</td><td class="item-tax">GST ${this.quantity(item.gstPercentage)}% ${this.money(tax)}</td><td class="right">${this.money(total)}</td></tr>`;
      })
      .join('');
    const metaRow = (label: string, value: string | undefined): string =>
      value
        ? `<div class="meta"><span>${label}</span><span class="value">${this.escape(value)}</span></div>`
        : '';
    const purchaseMeta = isPurchase
      ? [
          metaRow('Supplier invoice', receipt.supplierInvoiceNumber),
          metaRow('Supplier', receipt.supplierName),
          metaRow('Code', receipt.supplierCode),
          metaRow('Address', receipt.supplierAddress),
          metaRow('Phone', receipt.supplierPhone),
          metaRow('Email', receipt.supplierEmail),
          metaRow('GSTIN', receipt.supplierGstin),
        ].join('')
      : [
          metaRow('Customer', receipt.customerName),
          metaRow('Phone', receipt.customerPhone),
        ].join('');
    const documentTitle = isPurchase ? 'PURCHASE INVOICE' : 'SALES RECEIPT';
    const fileTitle = isPurchase ? receipt.supplierInvoiceNumber : receipt.invoiceNumber;
    const footer = isPurchase ? 'Purchase recorded' : 'Thank you for your purchase!';

    const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${this.escape(fileTitle)}</title><style>
      @page{size:${width} auto;margin:2mm}*{box-sizing:border-box}html,body{margin:0;padding:0;width:${bodyWidth};font-family:Arial,Helvetica,sans-serif;color:#111;font-size:10px;line-height:1.3}.receipt{width:100%;padding:1mm 0}.center{text-align:center}.company{font-size:15px;font-weight:700;line-height:1.12;margin:0 0 3px}.muted{font-size:9px;color:#333}.title{font-size:12px;font-weight:700;letter-spacing:.08em;margin:6px 0}.rule{border:0;border-top:1px dashed #333;margin:6px 0}.meta{display:flex;justify-content:space-between;gap:4px;margin:2px 0}.meta .value{text-align:right;overflow-wrap:anywhere}.items{width:100%;border-collapse:collapse}.items td{padding:2px 0;vertical-align:top}.item-name{font-weight:700;padding-top:4px!important}.item-price,.item-tax,.right{white-space:nowrap}.item-tax{font-size:9px;color:#333;text-align:center}.right{text-align:right}.totals{display:grid;gap:2px}.total-row{display:flex;justify-content:space-between;gap:8px}.grand{font-weight:700;font-size:12px;padding-top:4px;border-top:1px dashed #333;margin-top:3px}.thanks{margin-top:9px;font-weight:700}.print-button{display:flex;align-items:center;gap:6px;margin:12px auto;padding:8px 16px;font-size:13px}.print-button svg{width:18px;height:18px;fill:currentColor}@media print{.print-button{display:none}}
      </style></head><body><main class="receipt"><header class="center"><h1 class="company">${this.escape(company.companyName)}</h1><div class="muted">Owner: ${this.escape(company.legalName || company.companyName)}</div>${company.address ? `<div class="muted">${this.escape(company.address)}</div>` : ''}${company.phone ? `<div class="muted">Phone: ${this.escape(company.phone)}</div>` : ''}${company.gstNumber ? `<div class="muted">GSTIN: ${this.escape(company.gstNumber)}</div>` : ''}<div class="title">${documentTitle}</div></header><hr class="rule"><div class="meta"><span>Invoice</span><strong class="value">${this.escape(receipt.invoiceNumber)}</strong></div><div class="meta"><span>Date</span><span class="value">${this.escape(this.formatDate(receipt.invoiceDate))}</span></div>${purchaseMeta}<hr class="rule"><table class="items"><tbody>${safeItems}</tbody></table><hr class="rule"><div class="totals"><div class="total-row"><span>Subtotal</span><span>${this.money(receipt.subtotal)}</span></div><div class="total-row"><span>Discount</span><span>−${this.money(receipt.discountTotal)}</span></div><div class="total-row"><span>GST</span><span>${this.money(receipt.taxTotal)}</span></div><div class="total-row grand"><span>TOTAL</span><span>${this.money(receipt.total)}</span></div><div class="total-row"><span>Paid${receipt.paymentMethod ? ` (${this.escape(receipt.paymentMethod)})` : ''}</span><span>${this.money(receipt.paid)}</span></div><div class="total-row"><strong>Balance due</strong><strong>${this.money(receipt.balance)}</strong></div></div><footer class="center thanks">${footer}</footer><button class="print-button" aria-label="Print receipt" title="Print receipt" onclick="window.print()"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 9V3h12v6h1a3 3 0 0 1 3 3v6h-4v3H6v-3H2v-6a3 3 0 0 1 3-3h1zm2-4v4h8V5H8zm6 14v-4h-4v4h4zm4-3h2v-4a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v4h2v-3h12v3z"/></svg><span>Print receipt</span></button></main><script>window.addEventListener('afterprint',()=>window.close());window.addEventListener('load',()=>setTimeout(()=>window.print(),200));</script></body></html>`;
    if (this.isNativeApp) {
      void nativeReceiptPrint.print({
        html,
        jobName: `Invoice ${fileTitle}`,
      });
      return;
    }
    if (!target) return;
    target.document.open();
    target.document.write(html);
    target.document.close();
    target.focus();
  };

  private money = (value: number): string => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2,
    }).format(Number.isFinite(value) ? value : 0);
  };
  private quantity = (value: number): string => {
    return new Intl.NumberFormat('en-IN', { maximumFractionDigits: 3 }).format(value);
  };
  private formatDate = (value: string): string => {
    return formatUiDate(value);
  };
  private escape = (value: string): string => {
    return value.replace(
      /[&<>"']/g,
      (character) =>
        ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character] ??
        character,
    );
  };
}
