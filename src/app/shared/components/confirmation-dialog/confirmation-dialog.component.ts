import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

export interface ConfirmationDialogData {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
}

@Component({
  selector: 'app-confirmation-dialog',
  standalone: true,
  imports: [MatButtonModule, MatDialogModule, MatIconModule],
  template: `
    <section class="confirmation-dialog" [class.destructive]="data.destructive">
      <span class="dialog-icon">
        <mat-icon aria-hidden="true">{{
          data.destructive ? 'delete_outline' : 'help_outline'
        }}</mat-icon>
      </span>
      <span class="dialog-eyebrow">{{
        data.destructive ? 'CONFIRM DELETION' : 'CONFIRM THIS ACTION'
      }}</span>
      <h2 mat-dialog-title>{{ data.title }}</h2>
      <mat-dialog-content>
        <p>{{ data.message }}</p>
      </mat-dialog-content>
      <mat-dialog-actions>
        <button mat-stroked-button [mat-dialog-close]="false">
          {{ data.cancelLabel ?? 'Cancel' }}
        </button>
        <button
          class="confirm-button"
          mat-flat-button
          [color]="data.destructive ? 'warn' : 'primary'"
          [mat-dialog-close]="true"
        >
          <mat-icon aria-hidden="true">{{
            data.destructive ? 'delete_outline' : 'check'
          }}</mat-icon>
          {{ data.confirmLabel ?? 'Confirm' }}
        </button>
      </mat-dialog-actions>
    </section>
  `,
  styles: [
    `
      :host {
        display: block;
      }
      .confirmation-dialog {
        padding: 1.75rem;
        text-align: center;
      }
      .dialog-icon {
        display: grid;
        width: 3.25rem;
        height: 3.25rem;
        margin: 0 auto 1rem;
        place-items: center;
        border-radius: 50%;
        background: #e9f5ef;
        color: #137b64;
      }
      .destructive .dialog-icon {
        background: #fff0ee;
        color: #b42318;
      }
      .dialog-eyebrow {
        display: block;
        margin-bottom: 0.35rem;
        color: #b42318;
        font-size: 0.65rem;
        font-weight: 750;
        letter-spacing: 0.1em;
      }
      :not(.destructive) > .dialog-eyebrow {
        color: #137b64;
      }
      h2 {
        margin: 0;
        color: var(--text-primary, #183239);
        font-size: 1.35rem;
        font-weight: 700;
        line-height: 1.25;
      }
      mat-dialog-content {
        margin: 0.75rem 0 0;
        padding: 0;
      }
      p {
        margin: 0;
        color: var(--text-secondary, #667780);
        font-size: 0.92rem;
        line-height: 1.55;
        overflow-wrap: anywhere;
      }
      mat-dialog-actions {
        display: flex;
        min-height: 0;
        justify-content: center;
        gap: 0.75rem;
        margin: 1.4rem 0 0;
        padding: 1.15rem 0 0;
        border-top: 1px solid var(--border, #e4eaed);
      }
      mat-dialog-actions button {
        flex: 1;
        min-width: 0;
        border-radius: 0.6rem;
      }
      .confirm-button mat-icon {
        width: 1.1rem;
        height: 1.1rem;
        margin-right: 0.35rem;
        font-size: 1.1rem;
      }
      .confirm-button {
        white-space: nowrap;
      }
      @media (max-width: 420px) {
        mat-dialog-actions {
          flex-direction: column-reverse;
        }
        mat-dialog-actions button {
          flex: none;
          width: 100%;
        }
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConfirmationDialogComponent {
  readonly data = inject<ConfirmationDialogData>(MAT_DIALOG_DATA);
  readonly dialogRef = inject(MatDialogRef<ConfirmationDialogComponent, boolean>);
}
