import { TestBed } from '@angular/core/testing';
import { DynamicTableComponent } from './dynamic-table.component';

describe('DynamicTableComponent server-side search', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
    vi.useRealTimers();
  });

  it('debounces API queries while preserving the latest search term', async () => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({ imports: [DynamicTableComponent] });
    const fixture = TestBed.createComponent(DynamicTableComponent);
    fixture.componentRef.setInput('columns', []);
    fixture.componentRef.setInput('serverSide', true);
    const queries: string[] = [];
    fixture.componentInstance.queryChange.subscribe((query) => queries.push(query.search ?? ''));

    fixture.componentInstance.setSearch('c');
    fixture.componentInstance.setSearch('ca');
    fixture.componentInstance.setSearch('cable');

    await vi.advanceTimersByTimeAsync(299);
    expect(queries).toEqual([]);
    await vi.advanceTimersByTimeAsync(1);

    expect(queries).toEqual(['cable']);
    fixture.destroy();
  });

  it('keeps local search immediate', () => {
    TestBed.configureTestingModule({ imports: [DynamicTableComponent] });
    const fixture = TestBed.createComponent(DynamicTableComponent);
    fixture.componentRef.setInput('columns', []);
    const queries: unknown[] = [];
    fixture.componentInstance.queryChange.subscribe((query) => queries.push(query));

    fixture.componentInstance.setSearch('cable');

    expect(fixture.componentInstance.searchTerm()).toBe('cable');
    expect(fixture.componentInstance.appliedSearchTerm()).toBe('cable');
    expect(queries).toHaveLength(1);
    fixture.destroy();
  });

  it('applies server-side search immediately when submitted', async () => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({ imports: [DynamicTableComponent] });
    const fixture = TestBed.createComponent(DynamicTableComponent);
    fixture.componentRef.setInput('columns', []);
    fixture.componentRef.setInput('serverSide', true);
    const queries: string[] = [];
    fixture.componentInstance.queryChange.subscribe((query) => queries.push(query.search ?? ''));
    fixture.componentInstance.setSearch('cable');

    fixture.componentInstance.applySearch(new Event('submit'));
    expect(queries).toEqual(['cable']);

    await vi.advanceTimersByTimeAsync(300);
    expect(queries).toEqual(['cable']);
    fixture.destroy();
  });

  it('treats a missing rows input as an empty list', () => {
    TestBed.configureTestingModule({ imports: [DynamicTableComponent] });
    const fixture = TestBed.createComponent(DynamicTableComponent);
    fixture.componentRef.setInput('columns', []);
    fixture.componentRef.setInput('rows', undefined);

    expect(fixture.componentInstance.rows()).toEqual([]);
    expect(fixture.componentInstance.displayRows()).toEqual([]);
    expect(fixture.componentInstance.total()).toBe(0);
    fixture.destroy();
  });
});
