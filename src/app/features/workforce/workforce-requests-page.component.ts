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
import { WorkforceRequestService } from './workforce-request.service';
import { LeaveRequestRecord, PermissionRequestRecord } from './workforce-requests.models';

type WorkforceArea = 'leave' | 'permission-time';
type WorkforceMode = 'manage' | 'self';

@Component({
  selector: 'app-workforce-requests-page',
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
  templateUrl: './workforce-requests-page.component.html',
  styleUrl: './workforce-requests-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkforceRequestsPageComponent {
  readonly area = signal<WorkforceArea>('leave');
  readonly mode = signal<WorkforceMode>('self');
  readonly title = computed(() => {
    if (this.area() === 'leave') return this.mode() === 'manage' ? 'Leave requests' : 'Apply for leave';
    return this.mode() === 'manage' ? 'Permission-time requests' : 'Request permission time';
  });
  readonly today = this.localToday();
  readonly loading = signal(false);
  readonly leaveRequests = signal<readonly LeaveRequestRecord[]>([]);
  readonly permissionRequests = signal<readonly PermissionRequestRecord[]>([]);
  readonly leaveTypes = signal<readonly { value: number; label: string }[]>([]);
  readonly canApproveLeave = computed(() => this.auth.hasPermission('leave.approve'));
  readonly canApprovePermission = computed(() =>
    this.auth.hasPermission('permission-time.approve'),
  );

  leaveTypeId: number | null = null;
  leaveStartDate = this.today;
  leaveEndDate = this.today;
  leaveHalfDay = false;
  leaveHalfDayPart = 'Morning';
  leaveReason = '';
  permissionStartsAt = '';
  permissionEndsAt = '';
  permissionReason = '';
  decisionNote = '';

  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(WorkforceRequestService);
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
    if (this.area() === 'leave') this.loadLeaveRequests();
    else this.loadPermissionRequests();
  };

  openNativePicker(input: HTMLInputElement): void {
    input.showPicker();
  }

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
      this.notifications.error('Enter valid times in your local timezone.');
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
    value ? new Date(value).toLocaleString() : '—';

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
    const date = new Date(value);
    if (
      Number.isNaN(date.getTime()) ||
      date.getFullYear() !== year ||
      date.getMonth() !== month - 1 ||
      date.getDate() !== day ||
      date.getHours() !== hour ||
      date.getMinutes() !== minute
    ) return null;
    const offsetMinutes = -date.getTimezoneOffset();
    const sign = offsetMinutes >= 0 ? '+' : '-';
    const absoluteOffset = Math.abs(offsetMinutes);
    const offsetHours = String(Math.floor(absoluteOffset / 60)).padStart(2, '0');
    const offsetRemainder = String(absoluteOffset % 60).padStart(2, '0');
    return `${value}:00${sign}${offsetHours}:${offsetRemainder}`;
  };
}
