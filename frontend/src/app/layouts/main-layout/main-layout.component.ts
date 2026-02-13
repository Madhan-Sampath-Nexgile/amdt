import { Component, OnInit, OnDestroy, HostListener, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, NavigationEnd, RouterModule } from '@angular/router';
import { LoadingService } from '../../core/services/loading.service';
import { LayoutService } from '../../core/services/layout.service';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';
import { SidebarComponent } from '../../shared/components/sidebar/sidebar.component';
import { Observable, Subject } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [CommonModule, RouterModule, NavbarComponent, SidebarComponent],
  templateUrl: './main-layout.component.html',
  styleUrls: ['./main-layout.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class MainLayoutComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  sidebarOpen = true;
  isLoading$!: Observable<boolean>;
  loadingMessage$!: Observable<string>;
  loadingProgress$!: Observable<number>;
  isMobile = false;
  userToggledSidebar = false; // Track if user manually toggled sidebar

  constructor(
    private loadingService: LoadingService,
    private router: Router,
    private layoutService: LayoutService
  ) {}

  ngOnInit(): void {
    // Use observables for async pipe in template
    this.isLoading$ = this.loadingService.loading$;
    this.loadingMessage$ = this.loadingService.loadingMessage$;
    this.loadingProgress$ = this.loadingService.loadingProgress$;

    // Initialize layout service with current sidebar state
    this.layoutService.setSidebarOpen(this.sidebarOpen);

    // Subscribe to route changes with automatic cleanup
    this.router.events
      .pipe(
        filter(event => event instanceof NavigationEnd),
        takeUntil(this.destroy$)
      )
      .subscribe(() => {
        // Close mobile sidebar on route change
        if (this.isMobile) {
          this.sidebarOpen = false;
          this.layoutService.setSidebarOpen(false);
        }
      });

    // Check initial screen size
    this.checkScreenSize();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  @HostListener('window:resize', ['$event'])
  onResize(event: any): void {
    this.checkScreenSize();
  }

  private checkScreenSize(): void {
    const wasMobile = this.isMobile;
    this.isMobile = window.innerWidth < 768;

    // Auto-close sidebar on mobile
    if (this.isMobile) {
      this.sidebarOpen = false;
      this.layoutService.setSidebarOpen(false);
    } else if (wasMobile && !this.isMobile && !this.userToggledSidebar) {
      // Auto-open sidebar on desktop only if user hasn't manually toggled it
      this.sidebarOpen = true;
      this.layoutService.setSidebarOpen(true);
    }
  }


  onSidebarToggle(open: boolean): void {
    this.sidebarOpen = open;
    this.userToggledSidebar = true;
    // Broadcast sidebar state to all components
    this.layoutService.setSidebarOpen(open);
  }
}