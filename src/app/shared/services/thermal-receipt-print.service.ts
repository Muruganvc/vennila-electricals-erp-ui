import { Injectable } from '@angular/core';
import { CompanyProfile } from '../../core/services/company-profile.service';
import { formatUiDate } from '../utils/date-format';

export interface ThermalReceiptItem {
  name: string;
  quantity: number;
  quantityUnit?: string;
  unitPrice: number;
  discountPercentage: number;
  gstPercentage: number;
  taxAmount?: number;
}

export interface ThermalSalesReceipt {
  invoiceNumber: string;
  invoiceDate: string;
  customerName?: string;
  customerPhone?: string;
  items: readonly ThermalReceiptItem[];
  subtotal: number;
  discountTotal: number;
  taxTotal: number;
  total: number;
  paid: number;
  balance: number;
  paymentMethod?: string;
}

@Injectable({ providedIn: 'root' })
export class ThermalReceiptPrintService {
  openWindow = (): Window | null => {
    return window.open('', '_blank', 'popup,width=420,height=720');
  };

  print = (target: Window, company: CompanyProfile, receipt: ThermalSalesReceipt): void => {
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

    const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${this.escape(receipt.invoiceNumber)}</title><style>
      @page{size:${width} auto;margin:2mm}*{box-sizing:border-box}html,body{margin:0;padding:0;width:${bodyWidth};font-family:Arial,Helvetica,sans-serif;color:#111;font-size:10px;line-height:1.3}.receipt{width:100%;padding:1mm 0}.center{text-align:center}.company{font-size:15px;font-weight:700;line-height:1.12;margin:0 0 3px}.muted{font-size:9px;color:#333}.title{font-size:12px;font-weight:700;letter-spacing:.08em;margin:6px 0}.rule{border:0;border-top:1px dashed #333;margin:6px 0}.meta{display:flex;justify-content:space-between;gap:4px;margin:2px 0}.meta .value{text-align:right;overflow-wrap:anywhere}.items{width:100%;border-collapse:collapse}.items td{padding:2px 0;vertical-align:top}.item-name{font-weight:700;padding-top:4px!important}.item-price,.item-tax,.right{white-space:nowrap}.item-tax{font-size:9px;color:#333;text-align:center}.right{text-align:right}.totals{display:grid;gap:2px}.total-row{display:flex;justify-content:space-between;gap:8px}.grand{font-weight:700;font-size:12px;padding-top:4px;border-top:1px dashed #333;margin-top:3px}.thanks{margin-top:9px;font-weight:700}.print-button{display:block;margin:12px auto;padding:8px 16px;font-size:13px}@media print{.print-button{display:none}}
      </style></head><body><main class="receipt"><header class="center"><h1 class="company">${this.escape(company.companyName)}</h1><div class="muted">Owner: ${this.escape(company.legalName || company.companyName)}</div>${company.address ? `<div class="muted">${this.escape(company.address)}</div>` : ''}${company.phone ? `<div class="muted">Phone: ${this.escape(company.phone)}</div>` : ''}${company.gstNumber ? `<div class="muted">GSTIN: ${this.escape(company.gstNumber)}</div>` : ''}<div class="title">SALES RECEIPT</div></header><hr class="rule"><div class="meta"><span>Invoice</span><strong class="value">${this.escape(receipt.invoiceNumber)}</strong></div><div class="meta"><span>Date</span><span class="value">${this.escape(this.formatDate(receipt.invoiceDate))}</span></div>${receipt.customerName ? `<div class="meta"><span>Customer</span><span class="value">${this.escape(receipt.customerName)}</span></div>` : ''}${receipt.customerPhone ? `<div class="meta"><span>Phone</span><span class="value">${this.escape(receipt.customerPhone)}</span></div>` : ''}<hr class="rule"><table class="items"><tbody>${safeItems}</tbody></table><hr class="rule"><div class="totals"><div class="total-row"><span>Subtotal</span><span>${this.money(receipt.subtotal)}</span></div><div class="total-row"><span>Discount</span><span>−${this.money(receipt.discountTotal)}</span></div><div class="total-row"><span>GST</span><span>${this.money(receipt.taxTotal)}</span></div><div class="total-row grand"><span>TOTAL</span><span>${this.money(receipt.total)}</span></div><div class="total-row"><span>Paid${receipt.paymentMethod ? ` (${this.escape(receipt.paymentMethod)})` : ''}</span><span>${this.money(receipt.paid)}</span></div><div class="total-row"><strong>Balance due</strong><strong>${this.money(receipt.balance)}</strong></div></div><footer class="center thanks">Thank you for your purchase!</footer><button class="print-button" onclick="window.print()">Print receipt</button></main><script>window.addEventListener('afterprint',()=>window.close());window.addEventListener('load',()=>setTimeout(()=>window.print(),200));</script></body></html>`;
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
