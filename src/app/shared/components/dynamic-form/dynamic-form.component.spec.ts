import { TestBed } from '@angular/core/testing';
import { FormGroupDirective } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { DynamicFormComponent } from './dynamic-form.component';

describe('DynamicFormComponent initial values', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('updates controls when the selected row changes', () => {
    TestBed.configureTestingModule({ imports: [DynamicFormComponent] });
    const fixture = TestBed.createComponent(DynamicFormComponent);
    fixture.componentRef.setInput('fields', [
      { name: 'name', label: 'Name', type: 'text', row: 1, columns: 1, columnSpan: 1 },
    ]);
    fixture.componentRef.setInput('initialValue', { name: 'First row' });
    fixture.detectChanges();

    fixture.componentRef.setInput('initialValue', { name: 'Second row' });
    fixture.detectChanges();

    expect(fixture.componentInstance.form.controls['name'].value).toBe('Second row');
    fixture.destroy();
  });

  it('preserves edits when the parent recreates an equivalent initial value', () => {
    TestBed.configureTestingModule({ imports: [DynamicFormComponent] });
    const fixture = TestBed.createComponent(DynamicFormComponent);
    fixture.componentRef.setInput('fields', [
      { name: 'name', label: 'Name', type: 'text', row: 1, columns: 1, columnSpan: 1 },
    ]);
    fixture.componentRef.setInput('initialValue', { name: 'First row' });
    fixture.detectChanges();
    fixture.componentInstance.form.controls['name'].setValue('Edited value');

    fixture.componentRef.setInput('initialValue', { name: 'First row' });
    fixture.detectChanges();

    expect(fixture.componentInstance.form.controls['name'].value).toBe('Edited value');
    fixture.destroy();
  });

  it('clears submitted validation state when the form is reset', () => {
    TestBed.configureTestingModule({ imports: [DynamicFormComponent] });
    const fixture = TestBed.createComponent(DynamicFormComponent);
    const field = {
      name: 'name',
      label: 'Name',
      type: 'text' as const,
      required: true,
      row: 1,
      columns: 1,
      columnSpan: 1,
    };
    fixture.componentRef.setInput('fields', [field]);
    fixture.detectChanges();
    const formDirective = fixture.debugElement
      .query(By.directive(FormGroupDirective))
      .injector.get(FormGroupDirective);
    const control = fixture.componentInstance.form.controls['name'];

    fixture.nativeElement
      .querySelector('form')
      .dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    fixture.detectChanges();
    expect(formDirective.submitted).toBe(true);
    expect(fixture.componentInstance.errorMessage(field)).toBe('Name is required.');

    fixture.componentRef.setInput('resetRequest', 1);
    fixture.detectChanges();

    expect(formDirective.submitted).toBe(false);
    expect(control.touched).toBe(false);
    expect(fixture.componentInstance.errorMessage(field)).toBe('');
    fixture.destroy();
  });
});
