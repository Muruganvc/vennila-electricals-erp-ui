import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

export interface InvoicePaymentHistory {
  invoiceNumber: string;
  billAmount: number;
  pendingAmount: number;
  payments: readonly {
    paymentNumber: string;
    paidAt: string;
    paymentMethod: string;
    amount: number;
    balanceAfterPayment: number;
  }[];
}

@Component({
  selector: 'app-payment-history-dialog',
  standalone: true,
  imports: [MatButtonModule, MatDialogModule, MatIconModule],
  template: `
    <div mat-dialog-title class="dialog-heading">
      <div class="heading-copy">
        <span class="eyebrow"><mat-icon>receipt_long</mat-icon> INVOICE STATEMENT</span>
        <h2>Payment history</h2>
        <span class="invoice-number">Invoice · {{ data.invoiceNumber }}</span>
      </div>
      <button mat-icon-button type="button" mat-dialog-close aria-label="Close payment history"><mat-icon>close</mat-icon></button>
    </div>
    <mat-dialog-content class="dialog-content">
      <section class="summary" aria-label="Invoice payment summary">
        <div class="summary-item"><span>Invoice total</span><strong>{{ money(data.billAmount) }}</strong></div>
        <div class="summary-item"><span>Paid so far</span><strong>{{ money(totalPaid) }}</strong></div>
        <div class="summary-item due"><span>{{ data.pendingAmount > 0 ? 'Amount due' : 'Status' }}</span><strong>{{ data.pendingAmount > 0 ? money(data.pendingAmount) : 'Paid' }}</strong></div>
      </section>
      <div class="section-heading">
        <h3>Installments</h3>
        <span>{{ data.payments.length }} payment{{ data.payments.length === 1 ? '' : 's' }}</span>
      </div>
      @if (data.payments.length) {
        <div class="installment-list">
          @for (payment of data.payments; track payment.paymentNumber; let index = $index) {
            <article class="installment">
              <div class="installment-index">{{ index + 1 }}</div>
              <div class="installment-info">
                <strong>{{ date(payment.paidAt) }}</strong>
                <span>{{ payment.paymentNumber }} <i>·</i> {{ payment.paymentMethod }}</span>
              </div>
              <div class="installment-amount">
                <strong>{{ money(payment.amount) }}</strong>
                <span>{{ money(payment.balanceAfterPayment) }} due after</span>
              </div>
            </article>
          }
        </div>
      } @else {
        <div class="empty-state">
          <mat-icon>payments</mat-icon>
          <div><strong>No payments recorded yet</strong><span>Future installments will appear here.</span></div>
        </div>
      }
    </mat-dialog-content>
    <mat-dialog-actions align="end"><button mat-flat-button color="primary" type="button" mat-dialog-close>Done</button></mat-dialog-actions>
  `,
  styles: [`
    :host { display: block; width: min(42rem, calc(100vw - 2rem)); color: var(--text-primary); }
    .dialog-heading { box-sizing: border-box; display: flex; min-height: 0; align-items: center; gap: .7rem; margin: 0; padding: .75rem 1rem; background: linear-gradient(120deg, #0b2d33, #146c59); color: #fff; line-height: 1.2; }
    .heading-copy { display: grid; min-width: 0; flex: 1; gap: .12rem; }
    .eyebrow { display: flex; align-items: center; gap: .35rem; color: #a7e6cc; font-size: .59rem; font-weight: 800; letter-spacing: .13em; line-height: 1; }
    .eyebrow mat-icon { width: .95rem; height: .95rem; font-size: .95rem; }
    h2 { margin: 0; color: #fff; font-size: 1.05rem; font-weight: 750; line-height: 1.2; }
    .invoice-number { overflow-wrap: anywhere; color: #d3e6df; font-size: .68rem; line-height: 1.2; }
    .dialog-heading button { color: #fff; }
    .dialog-content { max-height: min(66vh, 38rem); padding: 1.15rem 1.35rem !important; }
    .summary { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); overflow: hidden; border: 1px solid var(--border); border-radius: .75rem; background: var(--surface-subtle); }
    .summary-item { display: grid; gap: .3rem; padding: .8rem .9rem; }
    .summary-item + .summary-item { border-left: 1px solid var(--border); }
    .summary-item span { color: var(--text-secondary); font-size: .68rem; font-weight: 600; }
    .summary-item strong { color: var(--text-primary); font-size: 1rem; font-weight: 800; }
    .summary-item.due { background: #effaf4; }
    .summary-item.due strong { color: #087443; }
    .section-heading { display: flex; align-items: center; justify-content: space-between; margin: 1.1rem 0 .55rem; }
    .section-heading h3 { margin: 0; color: var(--text-primary); font-size: .85rem; font-weight: 750; }
    .section-heading span { color: var(--text-secondary); font-size: .68rem; }
    .installment-list { display: grid; gap: .5rem; }
    .installment { display: grid; grid-template-columns: 2rem minmax(0, 1fr) auto; align-items: center; gap: .7rem; padding: .7rem .8rem; border: 1px solid var(--border); border-radius: .7rem; background: var(--surface); }
    .installment-index { display: grid; width: 1.75rem; height: 1.75rem; place-items: center; border-radius: 50%; background: #e4f5ed; color: var(--brand); font-size: .7rem; font-weight: 800; }
    .installment-info, .installment-amount { display: grid; gap: .2rem; }
    .installment-info strong { color: var(--text-primary); font-size: .76rem; }
    .installment-info span { overflow: hidden; color: var(--text-secondary); font-size: .66rem; text-overflow: ellipsis; white-space: nowrap; }
    .installment-info i { padding-inline: .12rem; font-style: normal; }
    .installment-amount { justify-items: end; text-align: right; }
    .installment-amount strong { color: #087443; font-size: .83rem; }
    .installment-amount span { color: var(--text-secondary); font-size: .64rem; }
    .empty-state { display: flex; align-items: center; gap: .75rem; padding: 1rem; border: 1px dashed var(--border); border-radius: .7rem; color: var(--brand); }
    .empty-state div { display: grid; gap: .18rem; }
    .empty-state strong { color: var(--text-primary); font-size: .78rem; }
    .empty-state span { color: var(--text-secondary); font-size: .69rem; }
    mat-dialog-actions { margin: 0; padding: .75rem 1.35rem .9rem; border-top: 1px solid var(--border); }
    @media (max-width: 620px) {
      :host { width: calc(100vw - 1.25rem); }
      .dialog-heading { padding: 1rem; }
      .dialog-content { padding: .9rem 1rem !important; }
      .summary-item { padding: .65rem .55rem; }
      .summary-item span { font-size: .61rem; }
      .summary-item strong { font-size: .82rem; }
      .installment { grid-template-columns: 1.75rem minmax(0, 1fr) auto; gap: .45rem; padding: .65rem .55rem; }
      .installment-amount strong { font-size: .74rem; }
      .installment-amount span { font-size: .58rem; }
      mat-dialog-actions { padding-inline: 1rem; }
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PaymentHistoryDialogComponent {
  readonly data = inject<InvoicePaymentHistory>(MAT_DIALOG_DATA);
  readonly totalPaid = this.data.payments.reduce((total, payment) => total + payment.amount, 0);

  money = (value: number): string =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(value);

  date = (value: string): string =>
    new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium' }).format(new Date(value));
}
