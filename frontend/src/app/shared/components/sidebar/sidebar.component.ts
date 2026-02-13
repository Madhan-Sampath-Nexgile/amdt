import { Component, OnInit, Output, EventEmitter, Input, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, NavigationEnd } from '@angular/router';
import { filter, map, startWith } from 'rxjs/operators';
import { Observable, combineLatest } from 'rxjs';
import { NotificationService } from '../../../core/services/notification.service';

interface MenuItem {
  id: string;
  label: string;
  icon: string;
  route?: string;
  children?: MenuItem[];
  isExpanded?: boolean;
  isActive?: boolean;
  description?: string;
  action?: 'logout' | 'navigate';
  separator?: boolean;
  badge?: number;
}

interface SidebarViewModel {
  activeRoute: string;
  unreadCount: number;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SidebarComponent implements OnInit {
  @Input() isOpen = true;
  @Output() toggle = new EventEmitter<boolean>();

  // Reactive data stream with async pipe
  vm$: Observable<SidebarViewModel> = combineLatest({
    activeRoute: this.router.events.pipe(
      filter(event => event instanceof NavigationEnd),
      map(event => (event as NavigationEnd).url),
      startWith(this.router.url) // Emit current URL immediately on init
    ),
    unreadCount: this.notificationService.getUnreadCount()
  });

  // Scenario-only navigation
  menuItems: MenuItem[] = [
    {
      id: 'scenario1-r',
      label: 'AI Crisis Recovery',
      icon: 'emergency',
      route: '/scenario1-r/onboarding',
      description: 'Intelligent Production Crisis Recovery - AI-Powered Agentic Workflow',
      separator: true
    },
    {
      id: 'scenario2-r',
      label: 'AI Compliance Docs',
      icon: 'assignment_turned_in',
      route: '/scenario2-r/onboarding',
      description: 'AI-powered compliance documentation generator'
    },
    {
      id: 'scenario3-r',
      label: 'AI Impact Analysis',
      icon: 'security',
      route: '/scenario3-r/onboarding',
      description: 'Predictive Security & Change Impact Analyzer'
    },
    {
      id: 'logout',
      label: 'Logout',
      icon: 'logout',
      action: 'logout',
      description: 'Sign out of your account'
    }
  ];

  constructor(
    private router: Router,
    private notificationService: NotificationService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    // Subscribe to update menu items when data changes
    this.vm$.subscribe(vm => {
      this.updateActiveStates(vm.activeRoute);
      // Update the badge on the notifications menu item
      const notifItem = this.menuItems.find(item => item.id === 'notifications');
      if (notifItem) {
        notifItem.badge = vm.unreadCount;
      }
      // Always trigger change detection after updating menu state
      this.cdr.markForCheck();
    });
  }

  // No ngOnDestroy needed - async pipe handles cleanup!

  toggleSidebar() {
    this.isOpen = !this.isOpen;
    this.toggle.emit(this.isOpen);
  }

  toggleMenuItem(item: MenuItem) {
    if (item.children) {
      item.isExpanded = !item.isExpanded;
      
      // Scroll to the expanded item after a short delay to allow animation
      if (item.isExpanded) {
        setTimeout(() => {
          this.scrollToExpandedItem(item.id);
        }, 100);
      }
    }
  }

  private scrollToExpandedItem(itemId: string) {
    const element = document.querySelector(`[data-item-id="${itemId}"]`);
    if (element) {
      element.scrollIntoView({ 
        behavior: 'smooth', 
        block: 'nearest',
        inline: 'nearest'
      });
    }
  }

  navigateToRoute(route: string) {
    this.router.navigate([route]);
  }

  handleMenuClick(item: MenuItem) {
    if (item.action === 'logout') {
      this.logout();
    } else if (item.children) {
      this.toggleMenuItem(item);
    } else if (item.route) {
      this.navigateToRoute(item.route);
    }
  }

  logout() {
    console.log('Logout clicked from sidebar');
    localStorage.removeItem('user');
    localStorage.removeItem('sessionToken');
    this.router.navigate(['/auth/login']);
  }

  private updateActiveStates(activeRoute: string) {
    this.menuItems.forEach(item => {
      item.isActive = false;
      if (item.children) {
        item.children.forEach(child => {
          child.isActive = activeRoute === child.route;
          if (child.isActive) {
            item.isActive = true;
            item.isExpanded = true;
          }
        });
      } else if (item.route) {
        // Special handling for scenario routes - check base path
        if (item.id === 'scenario1-r' || item.id === 'scenario2-r' || item.id === 'scenario3-r') {
          const basePath = '/' + item.id;
          item.isActive = activeRoute === basePath || activeRoute.startsWith(basePath + '/');
        } else {
          // Use startsWith for other routes to handle sub-routes properly
          item.isActive = activeRoute === item.route || activeRoute.startsWith(item.route + '/');
        }
      }
    });
  }
}
