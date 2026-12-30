import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../../core/services/api.service';

export interface ReportDateRange {
  from: string;
  to: string;
}
export interface ReportResult<T extends object> {
  generatedAt: string;
  rows: T[];
  totals: Record<string, number>;
}

@Injectable({ providedIn: 'root' })
export class ReportsService {
  private readonly api = inject(ApiService);
  run = <T extends object>(
    reportKey: string,
    range: ReportDateRange,
  ): Observable<ReportResult<T>> => {
    return this.api.get<ReportResult<T>>(`reports/${encodeURIComponent(reportKey)}`, {
      from: range.from,
      to: range.to,
    });
  };
  sales = <T extends object>(range: ReportDateRange): Observable<ReportResult<T>> => {
    return this.run<T>('sales', range);
  };
  purchases = <T extends object>(range: ReportDateRange): Observable<ReportResult<T>> => {
    return this.run<T>('purchases', range);
  };
  stock = <T extends object>(range: ReportDateRange): Observable<ReportResult<T>> => {
    return this.run<T>('stock', range);
  };
  profitAndLoss = <T extends object>(range: ReportDateRange): Observable<ReportResult<T>> => {
    return this.run<T>('profit-and-loss', range);
  };
  gst = <T extends object>(range: ReportDateRange): Observable<ReportResult<T>> => {
    return this.run<T>('gst', range);
  };
}
