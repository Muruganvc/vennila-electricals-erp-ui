import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../../core/services/api.service';
import { DashboardSummary } from './dashboard.models';

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private readonly api = inject(ApiService);
  getSummary = (): Observable<DashboardSummary> => {
    return this.api.get<DashboardSummary>('dashboard/summary');
  };
}
