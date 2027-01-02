import { BreakpointObserver } from '@angular/cdk/layout';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { LoadingIndicatorComponent } from '../../shared/components/loading-indicator/loading-indicator.component';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter, timer } from 'rxjs';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/auth/auth.service';
import { LoadingService } from '../../core/services/loading.service';
import { NotificationService } from '../../core/services/notification.service';
import { CompanyProfileService } from '../../core/services/company-profile.service';
import { PwaInstallService } from '../../core/services/pwa-install.service';
import { ThemeService } from '../../core/services/theme.service';
import { environment } from '../../../environments/environment';
import { GuestOrderService } from '../../features/commerce/guest-order.service';
import { NavigationItem, NAVIGATION } from './navigation.model';

interface DatabaseInfo {
  databaseName: string;
  providerName: string | null;
}

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatButtonModule,
    MatExpansionModule,
    MatIconModule,
    MatMenuModule,
    MatSidenavModule,
    MatToolbarModule,
    LoadingIndicatorComponent,
  ],
  templateUrl: './main-layout.component.html',
  styleUrl: './main-layout.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MainLayoutComponent {
  readonly navigation = NAVIGATION;
  readonly visibleMenuCount = computed(() =>
    NAVIGATION.reduce((count, item) => {
      if (item.children) return count + item.children.filter((child) => this.canSee(child)).length;
      return count + (this.canSee(item) ? 1 : 0);
    }, 0),
  );
  readonly isMobile = signal(false);
  readonly mobileOpen = signal(false);
  readonly sidebarCollapsed = signal(false);
  readonly breadcrumbs = signal<string[]>(['Dashboard']);
  readonly databaseInfo = signal<DatabaseInfo | null>(null);
  readonly databaseInfoUnavailable = signal(false);
  readonly databaseLabel = computed(() => {
    const info = this.databaseInfo();
    if (!info) return this.databaseInfoUnavailable() ? 'unavailable' : 'checking…';
    const provider = info.providerName?.split('.').pop() || info.providerName;
    return provider ? `${info.databaseName} (${provider})` : info.databaseName;
  });
  readonly year = new Date().getFullYear();
  readonly appVersion = environment.appVersion;
  readonly companyProfile = inject(CompanyProfileService);
  readonly pwaInstall = inject(PwaInstallService);
  readonly theme = inject(ThemeService);
  readonly loading = inject(LoadingService);

  readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly breakpoints = inject(BreakpointObserver);
  private readonly notifications = inject(NotificationService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly guestOrders = inject(GuestOrderService);
  private readonly api = inject(ApiService);
  private pendingGuestOrderCountRefreshFailed = false;
  private pendingGuestOrderCountLoading = false;
  readonly pendingGuestOrderCount = this.guestOrders.pendingCount;

  constructor() {
    this.refreshWorkspaceStatus();
    timer(30_000, 30_000)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.refreshWorkspaceStatus());
    this.breakpoints
      .observe('(max-width: 900px)')
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(({ matches }) => {
        this.isMobile.set(matches);
        if (matches) this.sidebarCollapsed.set(false);
        if (!matches) this.mobileOpen.set(false);
      });
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((event) => {
        if (event instanceof NavigationEnd) {
          this.mobileOpen.set(false);
          this.setBreadcrumbs(event.urlAfterRedirects);
        }
      });
    this.setBreadcrumbs(this.router.url);
    if (this.auth.hasPermission('sales.read')) {
      this.refreshGuestOrderCount(true);
      timer(60_000, 60_000)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe(() => this.refreshGuestOrderCount());
    }
  }

  isExpanded = (item: NavigationItem): boolean => {
    return (
      item.children?.some(
        (child) => child.route === this.router.url || this.router.url.startsWith(`${child.route}/`),
      ) ?? false
    );
  };

  canSee = (item: NavigationItem): boolean => {
    if (item.role) {
      const roles = Array.isArray(item.role) ? item.role : [item.role];
      if (!roles.some((role) => this.auth.hasRole(role))) return false;
    }
    if (item.children) return item.children.some((child) => this.canSee(child));
    return !item.permission || this.auth.hasPermission(item.permission);
  };

  toggleMenu = (): void => {
    if (this.isMobile()) this.mobileOpen.update((open) => !open);
    else this.sidebarCollapsed.update((collapsed) => !collapsed);
  };

  expandSidebar = (): void => {
    this.sidebarCollapsed.set(false);
  };

  showNotifications = (): void => {
    if (this.pendingGuestOrderCount() > 0 && this.auth.hasPermission('sales.read')) {
      void this.router.navigateByUrl('/sales/guest-orders');
      return;
    }
    this.notifications.info('You are all caught up.');
  };

  installApp = async (): Promise<void> => {
    if (this.pwaInstall.isIos()) {
      this.notifications.info('To install: tap Share in Safari, then choose Add to Home Screen.');
      return;
    }
    const installed = await this.pwaInstall.install();
    if (installed) this.notifications.success('Inventra ERP was added to your home screen.');
  };

  logout = (): void => {
    this.auth.logout().subscribe(() => this.router.navigateByUrl('/'));
  };

  private refreshWorkspaceStatus = (): void => {
    this.api
      .get<DatabaseInfo>('database-info')
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (info) => {
          this.databaseInfo.set(info);
          this.databaseInfoUnavailable.set(false);
        },
        error: () => this.databaseInfoUnavailable.set(true),
      });
  };

  private refreshGuestOrderCount = (initial = false): void => {
    if (this.pendingGuestOrderCountLoading) return;
    this.pendingGuestOrderCountLoading = true;
    this.guestOrders
      .refreshPendingCount()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (count) => {
          this.pendingGuestOrderCountLoading = false;
          this.pendingGuestOrderCountRefreshFailed = false;
          if (initial && count > 0)
            this.notifications.info(
              `${count} guest order${count === 1 ? '' : 's'} awaiting review.`,
            );
        },
        error: () => {
          this.pendingGuestOrderCountLoading = false;
          if (!initial || this.pendingGuestOrderCountRefreshFailed) return;
          this.pendingGuestOrderCountRefreshFailed = true;
          this.notifications.error('Pending guest orders could not be loaded.');
        },
      });
  };

  private setBreadcrumbs = (url: string): void => {
    const segments = url.split('?')[0].split('/').filter(Boolean);
    const labels = segments.map((segment) =>
      segment
        .split('-')
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' '),
    );
    this.breadcrumbs.set(labels.length ? labels : ['Dashboard']);
  };
}
