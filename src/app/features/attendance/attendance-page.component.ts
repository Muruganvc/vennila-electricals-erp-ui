import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { AuthService } from '../../core/auth/auth.service';
import { NotificationService } from '../../core/services/notification.service';
import { AttendanceService } from './attendance.service';
import {
  AttendanceEntry,
  AttendanceSettings,
  LeaveRequestRecord,
  LookupOption,
  PermissionRequestRecord,
} from './attendance.models';

type WorkforceArea = 'attendance' | 'leave' | 'permission-time';
type WorkforceMode = 'manage' | 'self';

@Component({
  selector: 'app-attendance-page',
  standalone: true,
  imports: [
    FormsModule,
    MatButtonModule,
    MatCheckboxModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatSelectModule,
  ],
  templateUrl: './attendance-page.component.html',
  styleUrl: './attendance-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AttendancePageComponent {
  readonly area = signal<WorkforceArea>('attendance');
  readonly mode = signal<WorkforceMode>('self');
  readonly title = computed(() => {
    const area = this.area();
    const mode = this.mode();
    if (area === 'attendance') return mode === 'manage' ? 'Attendance management' : 'My attendance';
    if (area === 'leave') return mode === 'manage' ? 'Leave requests' : 'Apply for leave';
    return mode === 'manage' ? 'Permission-time requests' : 'Request permission time';
  });
  readonly today = this.localToday();
  readonly fromDate = signal(`${this.today.slice(0, 7)}-01`);
  readonly toDate = signal(this.today);
  readonly selectedDate = signal(this.today);
  readonly loading = signal(false);
  readonly attendance = signal<readonly AttendanceEntry[]>([]);
  readonly todayAttendance = signal<AttendanceEntry | null>(null);
  readonly history = signal<readonly AttendanceEntry[]>([]);
  readonly leaveRequests = signal<readonly LeaveRequestRecord[]>([]);
  readonly permissionRequests = signal<readonly PermissionRequestRecord[]>([]);
  readonly employeeOptions = signal<readonly LookupOption[]>([]);
  readonly leaveTypes = signal<readonly LookupOption[]>([]);
  readonly settings = signal<AttendanceSettings>({ timeZoneId: 'Asia/Kolkata', workingDays: [] });
  timeZoneIdDraft = 'Asia/Kolkata';
  readonly days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  readonly hasAttendanceMark = computed(() => this.auth.hasPermission('attendance.mark'));
  readonly hasAttendanceSettings = computed(() => this.auth.hasPermission('attendance.settings'));
  readonly canApproveLeave = computed(() => this.auth.hasPermission('leave.approve'));
  readonly canApprovePermission = computed(() => this.auth.hasPermission('permission-time.approve'));

  leaveTypeId: number | null = null;
  leaveStartDate = this.today;
  leaveEndDate = this.today;
  leaveHalfDay = false;
  leaveHalfDayPart = 'Morning';
  leaveReason = '';
  permissionStartsAt = '';
  permissionEndsAt = '';
  permissionReason = '';
  manualEmployeeId: number | null = null;
  manualStatus = 'Present';
  manualCheckIn = '';
  manualCheckOut = '';
  manualNote = '';
  decisionNote = '';

  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(AttendanceService);
  private readonly auth = inject(AuthService);
  private readonly notifications = inject(NotificationService);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    this.area.set(this.route.snapshot.data['workforceArea'] as WorkforceArea);
    this.mode.set(this.route.snapshot.data['workforceMode'] as WorkforceMode);
    this.load();
  }

  load = (): void => {
    this.loading.set(true);
    if (this.area() === 'attendance') {
      if (this.mode() === 'manage') this.loadManagedAttendance();
      else this.loadMyAttendance();
    } else if (this.area() === 'leave') {
      this.loadLeaveRequests();
    } else {
      this.loadPermissionRequests();
    }
  };

  openNativePicker(input: HTMLInputElement): void {
    input.showPicker();
  }

  loadManagedAttendance = (): void => {
    this.api
      .attendanceForDate(this.selectedDate())
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (rows) => {
          this.attendance.set(rows);
          this.loading.set(false);
        },
        error: () => {
          this.notifications.error('Attendance could not be loaded.');
          this.loading.set(false);
        },
      });
      if (this.mode() === 'self') {
        this.api
          .settings()
          .pipe(takeUntilDestroyed(this.destroyRef))
          .subscribe({
            next: (value) => {
              this.settings.set(value);
              this.timeZoneIdDraft = value.timeZoneId;
            },
            error: () => this.notifications.error('Business timezone could not be loaded.'),
          });
      }
    if (this.hasAttendanceMark()) {
      this.api
        .employeeOptions()
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: (options) => this.employeeOptions.set(options),
          error: () => this.notifications.error('Employee options could not be loaded.'),
        });
    }
    if (this.hasAttendanceSettings() || this.hasAttendanceMark()) {
      this.api
        .settings()
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: (value) => {
            this.settings.set(value);
            this.timeZoneIdDraft = value.timeZoneId;
          },
          error: () => this.notifications.error('Attendance settings could not be loaded.'),
        });
    }
  };

  loadMyAttendance = (): void => {
    this.api
      .myToday()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (value) => this.todayAttendance.set(value),
        error: () => this.notifications.error('Today’s attendance could not be loaded.'),
      });
    this.api
      .myAttendance(this.fromDate(), this.toDate())
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (rows) => {
          this.history.set(rows);
          this.loading.set(false);
        },
        error: () => {
          this.notifications.error('Attendance history could not be loaded.');
          this.loading.set(false);
        },
      });
  };

  recordCheck = (action: 'in' | 'out'): void => {
    const request = action === 'in' ? this.api.checkIn() : this.api.checkOut();
    request.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (value) => {
        this.todayAttendance.set(value);
        this.notifications.success(action === 'in' ? 'Check-in recorded.' : 'Check-out recorded.');
        this.loadMyAttendance();
      },
      error: () => this.notifications.error('Attendance could not be updated.'),
    });
  };

  saveManualAttendance = (): void => {
    if (!this.manualEmployeeId) return;
    const checkInAt = this.localInputToIso(this.manualCheckIn);
    const checkOutAt = this.localInputToIso(this.manualCheckOut);
    if ((this.manualCheckIn && !checkInAt) || (this.manualCheckOut && !checkOutAt)) {
      this.notifications.error('Enter valid attendance times in the configured business timezone.');
      return;
    }
    this.api
      .markAttendance({
        employeeId: this.manualEmployeeId,
        workDate: this.selectedDate(),
        status: this.manualStatus,
        checkInAt,
        checkOutAt,
        note: this.manualNote.trim() || null,
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.notifications.success('Attendance saved.');
          this.manualEmployeeId = null;
          this.manualCheckIn = '';
          this.manualCheckOut = '';
          this.manualNote = '';
          this.loadManagedAttendance();
        },
        error: () => this.notifications.error('Attendance could not be saved. Check the selected times.'),
      });
  };

  saveSettings = (): void => {
    const request = { ...this.settings(), timeZoneId: this.timeZoneIdDraft.trim() };
    this.api
      .updateSettings(request)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (value) => {
          this.settings.set(value);
          this.timeZoneIdDraft = value.timeZoneId;
          this.notifications.success('Attendance schedule saved.');
        },
        error: () => this.notifications.error('Attendance schedule could not be saved.'),
      });
  };

  toggleWorkingDay = (day: string, checked: boolean): void => {
    const current = this.settings().workingDays;
    this.settings.set({
      ...this.settings(),
      workingDays: checked ? [...current, day] : current.filter((value) => value !== day),
    });
  };

  loadLeaveRequests = (): void => {
    const request = this.mode() === 'manage' ? this.api.allLeaveRequests() : this.api.myLeaveRequests();
    request.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (rows) => {
        this.leaveRequests.set(rows);
        this.loading.set(false);
      },
      error: () => {
        this.notifications.error('Leave requests could not be loaded.');
        this.loading.set(false);
      },
    });
    if (this.mode() === 'self') {
      this.api
        .leaveTypeOptions()
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: (options) => {
            this.leaveTypes.set(options);
            this.leaveTypeId = options[0]?.value ?? null;
          },
          error: () => this.notifications.error('Leave types could not be loaded.'),
        });
    }
  };

  submitLeave = (): void => {
    if (!this.leaveTypeId) return;
    this.api
      .applyLeave({
        leaveTypeId: this.leaveTypeId,
        startDate: this.leaveStartDate,
        endDate: this.leaveEndDate,
        isHalfDay: this.leaveHalfDay,
        halfDayPart: this.leaveHalfDay ? this.leaveHalfDayPart : null,
        reason: this.leaveReason.trim(),
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.notifications.success('Leave request submitted.');
          this.leaveReason = '';
          this.loadLeaveRequests();
        },
        error: () => this.notifications.error('Leave request could not be submitted.'),
      });
  };

  decideLeave = (request: LeaveRequestRecord, decision: 'Approve' | 'Reject'): void => {
    this.api
      .decideLeave(request.id, decision, this.decisionNote.trim())
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.notifications.success(
            decision === 'Approve' ? 'Leave request approved.' : 'Leave request rejected.',
          );
          this.decisionNote = '';
          this.loadLeaveRequests();
        },
        error: () => this.notifications.error('Leave request could not be reviewed.'),
      });
  };

  cancelLeave = (request: LeaveRequestRecord): void => {
    this.api
      .cancelLeave(request.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.notifications.success('Leave request cancelled.');
          this.loadLeaveRequests();
        },
        error: () => this.notifications.error('Leave request could not be cancelled.'),
      });
  };

  loadPermissionRequests = (): void => {
    const request =
      this.mode() === 'manage' ? this.api.allPermissionRequests() : this.api.myPermissionRequests();
    request.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (rows) => {
        this.permissionRequests.set(rows);
        this.loading.set(false);
      },
      error: () => {
        this.notifications.error('Permission-time requests could not be loaded.');
        this.loading.set(false);
      },
    });
  };

  submitPermission = (): void => {
    const startsAt = this.localInputToIso(this.permissionStartsAt);
    const endsAt = this.localInputToIso(this.permissionEndsAt);
    if (!startsAt || !endsAt) {
      this.notifications.error('Enter valid times in the configured business timezone.');
      return;
    }
    this.api
      .applyPermission({ startsAt, endsAt, reason: this.permissionReason.trim() })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.notifications.success('Permission-time request submitted.');
          this.permissionReason = '';
          this.loadPermissionRequests();
        },
        error: () => this.notifications.error('Permission-time request could not be submitted.'),
      });
  };

  decidePermission = (request: PermissionRequestRecord, decision: 'Approve' | 'Reject'): void => {
    this.api
      .decidePermission(request.id, decision, this.decisionNote.trim())
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.notifications.success(
            decision === 'Approve'
              ? 'Permission request approved.'
              : 'Permission request rejected.',
          );
          this.decisionNote = '';
          this.loadPermissionRequests();
        },
        error: () => this.notifications.error('Permission request could not be reviewed.'),
      });
  };

  cancelPermission = (request: PermissionRequestRecord): void => {
    this.api
      .cancelPermission(request.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.notifications.success('Permission request cancelled.');
          this.loadPermissionRequests();
        },
        error: () => this.notifications.error('Permission request could not be cancelled.'),
      });
  };

  formatDateTime = (value: string | null): string =>
    value
      ? new Date(value).toLocaleString(undefined, { timeZone: this.settings().timeZoneId })
      : '—';

  durationHours = (startsAt: string, endsAt: string): string =>
    ((new Date(endsAt).getTime() - new Date(startsAt).getTime()) / 3_600_000).toFixed(2);

  private localToday(): string {
    const date = new Date();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${date.getFullYear()}-${month}-${day}`;
  }

  private localInputToIso = (value: string): string | null => {
    const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value);
    if (!match) return null;
    const [year, month, day, hour, minute] = match.slice(1).map(Number);
    const wallClock = Date.UTC(year, month - 1, day, hour, minute);
    const normalized = new Date(wallClock);
    if (
      normalized.getUTCFullYear() !== year ||
      normalized.getUTCMonth() !== month - 1 ||
      normalized.getUTCDate() !== day ||
      normalized.getUTCHours() !== hour ||
      normalized.getUTCMinutes() !== minute
    ) return null;
    const formatter = new Intl.DateTimeFormat('en-CA', {
      timeZone: this.settings().timeZoneId,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    });
    let instant = wallClock;
    for (let attempt = 0; attempt < 3; attempt++) {
      const parts = new Map(
        formatter.formatToParts(new Date(instant)).map((part) => [part.type, Number(part.value)]),
      );
      const zonedWallClock = Date.UTC(
        parts.get('year') ?? 0,
        (parts.get('month') ?? 1) - 1,
        parts.get('day') ?? 1,
        parts.get('hour') ?? 0,
        parts.get('minute') ?? 0,
      );
      const adjustment = wallClock - zonedWallClock;
      if (adjustment === 0) return new Date(instant).toISOString();
      instant += adjustment;
    }
    return null;
  };
}
