import { Routes } from '@angular/router';
import { AuthGuard } from './core/guards/auth.guard';
import { MainLayoutComponent } from './layouts/main-layout/main-layout.component';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'auth/login',
    pathMatch: 'full'
  },
  {
    path: 'auth',
    loadChildren: () => import('./features/auth/auth.routes').then(m => m.authRoutes)
  },
  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [AuthGuard],
    children: [
      {
        path: 'scenario1-r',
        loadChildren: () => import('./scenarios/scenario1-r/scenario1-r.routes').then(m => m.scenario1RRoutes)
      },
      {
        path: 'scenario2-r',
        loadChildren: () => import('./scenarios/scenario2-r/scenario2-r.routes').then(m => m.scenario2RRoutes)
      },
      {
        path: 'scenario3-r',
        loadChildren: () => import('./scenarios/scenario3-r/scenario3-r.routes').then(m => m.scenario3RRoutes)
      }
    ]
  },
  {
    path: '**',
    redirectTo: 'auth/login'
  }
];
