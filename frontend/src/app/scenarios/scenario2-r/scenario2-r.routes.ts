import { Routes } from '@angular/router';

export const scenario2RRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('./scenario2.component').then(m => m.Scenario2R2Component),
    title: 'Scenario2 - Nexgile-Versionmind'
  },
  {
    path: 'onboarding',
    loadComponent: () => import('./scenario2-onboarding.component').then(m => m.Scenario2OnboardingComponentR2),
    title: 'AI Compliance Documentation - Onboarding'
  }
];
