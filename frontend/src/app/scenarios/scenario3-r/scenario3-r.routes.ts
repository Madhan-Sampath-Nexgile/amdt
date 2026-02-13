import { Routes } from '@angular/router';

export const scenario3RRoutes: Routes = [
  {
    path: '',
    redirectTo: 'input',
    pathMatch: 'full'
  },
  {
    path: 'onboarding',
    loadComponent: () => import('./screens/onboarding/onboarding.component').then(m => m.OnboardingComponentR3),
    title: 'AI Change Impact Analyzer - Overview'
  },
  {
    path: 'input',
    loadComponent: () => import('./screens/input/input.component').then(m => m.InputComponentR3),
    title: 'AI Change Impact Analyzer - Nexgile-Versionmind'
  },
  {
    path: 'orchestration',
    loadComponent: () => import('./screens/orchestration/orchestration.component').then(m => m.OrchestrationComponentR3),
    title: 'AI Agents Analyzing - Nexgile-Versionmind'
  },
  {
    path: 'results',
    loadComponent: () => import('./screens/results/results.component').then(m => m.ResultsComponentR3),
    title: 'Analysis Results - Nexgile-Versionmind'
  }
];
