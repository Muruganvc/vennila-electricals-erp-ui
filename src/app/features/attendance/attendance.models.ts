export interface AttendanceEntry {
  employeeId: number;
  employeeCode: string;
  employeeName: string;
  workDate: string;
  status: string;
  checkInAt: string | null;
  checkOutAt: string | null;
  note: string | null;
  source: string;
}

export interface LeaveRequestRecord {
  id: number;
  employeeId: number;
  employeeCode: string;
  employeeName: string;
  leaveTypeId: number;
  leaveTypeName: string;
  startDate: string;
  endDate: string;
  isHalfDay: boolean;
  halfDayPart: string | null;
  reason: string;
  status: string;
  reviewNote: string | null;
  createdAt: string;
}

export interface PermissionRequestRecord {
  id: number;
  employeeId: number;
  employeeCode: string;
  employeeName: string;
  startsAt: string;
  endsAt: string;
  reason: string;
  status: string;
  reviewNote: string | null;
  createdAt: string;
}

export interface AttendanceSettings {
  timeZoneId: string;
  workingDays: string[];
}

export interface LookupOption {
  value: number;
  label: string;
}
