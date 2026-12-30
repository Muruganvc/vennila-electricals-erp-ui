import { Directive, HostListener, booleanAttribute, input } from '@angular/core';
import { sanitizePhoneNumber } from '../utils/phone-number';

@Directive({
  selector: '[phoneDigitsOnly]',
  standalone: true,
})
export class PhoneDigitsOnlyDirective {
  readonly enabled = input(true, { alias: 'phoneDigitsOnly', transform: booleanAttribute });

  @HostListener('keydown', ['$event'])
  onKeydown(event: KeyboardEvent): void {
    if (!this.enabled()) return;
    if (
      event.ctrlKey ||
      event.metaKey ||
      event.altKey ||
      event.key.length !== 1 ||
      /^[0-9]$/.test(event.key)
    ) {
      return;
    }
    event.preventDefault();
  }

  @HostListener('beforeinput', ['$event'])
  onBeforeInput(event: InputEvent): void {
    if (!this.enabled() || event.inputType.startsWith('delete') || event.data === null) return;
    if (/[^0-9]/.test(event.data)) event.preventDefault();
  }

  @HostListener('paste', ['$event'])
  onPaste(event: ClipboardEvent): void {
    if (!this.enabled()) return;
    const text = event.clipboardData?.getData('text');
    if (text && /[^0-9]/.test(text)) event.preventDefault();
  }

  @HostListener('input', ['$event'])
  onInput(event: Event): void {
    if (!this.enabled()) return;
    const inputElement = event.target as HTMLInputElement;
    const phone = sanitizePhoneNumber(inputElement.value);
    if (inputElement.value === phone) return;
    inputElement.value = phone;
    inputElement.dispatchEvent(new Event('input', { bubbles: true }));
  }
}
