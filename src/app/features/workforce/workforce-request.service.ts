import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../../core/services/api.service';
import {
  LeaveRequestRecord,
  LookupOption,
  PermissionRequestRecord,
} from './workforce-requests.models';

@Injectable({ providedIn: 'root' })
export class WorkforceRequestService {
  private readonly api = inject(ApiService);

  leaveTypeOptions = (): Observable<LookupOption[]> =>
    this.api.get<LookupOption[]>('lookups/leave-types');
  myLeaveRequests = (): Observable<LeaveRequestRecord[]> =>
    this.api.get<LeaveRequestRecord[]>('leave-requests/mine');
  allLeaveRequests = (): Observable<LeaveRequestRecord[]> =>
    this.api.get<LeaveRequestRecord[]>('leave-requests');
  applyLeave = (value: {
    leaveTypeId: number;
    startDate: string;
    endDate: string;
    isHalfDay: boolean;
    halfDayPart: string | null;
    reason: string;
  }): Observable<LeaveRequestRecord> =>
    this.api.post<LeaveRequestRecord, typeof value>('leave-requests', value);
  decideLeave = (
    id: number,
    decision: 'Approve' | 'Reject',
    note: string,
  ): Observable<LeaveRequestRecord> =>
    this.api.post<LeaveRequestRecord, { decision: string; note: string }>(
      `leave-requests/${id}/decision`,
      { decision, note },
    );
  cancelLeave = (id: number): Observable<void> => this.api.delete<void>(`leave-requests/${id}`);
  myPermissionRequests = (): Observable<PermissionRequestRecord[]> =>
    this.api.get<PermissionRequestRecord[]>('permission-requests/mine');
  allPermissionRequests = (): Observable<PermissionRequestRecord[]> =>
    this.api.get<PermissionRequestRecord[]>('permission-requests');
  applyPermission = (value: {
    startsAt: string;
    endsAt: string;
    reason: string;
  }): Observable<PermissionRequestRecord> =>
    this.api.post<PermissionRequestRecord, typeof value>('permission-requests', value);
  decidePermission = (
    id: number,
    decision: 'Approve' | 'Reject',
    note: string,
  ): Observable<PermissionRequestRecord> =>
    this.api.post<PermissionRequestRecord, { decision: string; note: string }>(
      `permission-requests/${id}/decision`,
      { decision, note },
    );
  cancelPermission = (id: number): Observable<void> =>
    this.api.delete<void>(`permission-requests/${id}`);
}
