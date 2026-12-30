import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../../core/services/api.service';
import {
  AttendanceEntry,
  AttendanceSettings,
  LeaveRequestRecord,
  LookupOption,
  PermissionRequestRecord,
} from './attendance.models';

@Injectable({ providedIn: 'root' })
export class AttendanceService {
  private readonly api = inject(ApiService);

  attendanceForDate = (date: string): Observable<AttendanceEntry[]> =>
    this.api.get<AttendanceEntry[]>('attendance', { date });
  myToday = (): Observable<AttendanceEntry> =>
    this.api.get<AttendanceEntry>('attendance/mine/today');
  myAttendance = (from: string, to: string): Observable<AttendanceEntry[]> =>
    this.api.get<AttendanceEntry[]>('attendance/mine', { from, to });
  checkIn = (): Observable<AttendanceEntry> =>
    this.api.post<AttendanceEntry, Record<string, never>>('attendance/check-in', {});
  checkOut = (): Observable<AttendanceEntry> =>
    this.api.post<AttendanceEntry, Record<string, never>>('attendance/check-out', {});
  markAttendance = (value: {
    employeeId: number;
    workDate: string;
    status: string;
    checkInAt: string | null;
    checkOutAt: string | null;
    note: string | null;
  }): Observable<AttendanceEntry> => this.api.put<AttendanceEntry, typeof value>('attendance/manual', value);
  settings = (): Observable<AttendanceSettings> =>
    this.api.get<AttendanceSettings>('attendance/settings');
  updateSettings = (value: AttendanceSettings): Observable<AttendanceSettings> =>
    this.api.put<AttendanceSettings, AttendanceSettings>('attendance/settings', value);
  employeeOptions = (): Observable<LookupOption[]> =>
    this.api.get<LookupOption[]>('lookups/employees');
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
  decideLeave = (id: number, decision: 'Approve' | 'Reject', note: string): Observable<LeaveRequestRecord> =>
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
