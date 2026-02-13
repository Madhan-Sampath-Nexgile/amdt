import { Routes } from '@angular/router';

export const scenario1RRoutes: Routes = [
  {
    path: '',
    redirectTo: 'onboarding',
    pathMatch: 'full'
  },
  {
    path: 'onboarding',
    loadComponent: () => import('./screens-v2/onboarding/onboarding.component')
      .then(m => m.OnboardingComponentR1),
    title: 'AI Crisis Recovery - Overview'
  },
  {
    path: 'trigger',
    loadComponent: () => import('./screens-v2/trigger/trigger.component')
      .then(m => m.TriggerComponentR1),
    title: 'Configure & Launch - AI Crisis Recovery'
  },
  {
    path: 'orchestra',
    loadComponent: () => import('./screens-v2/orchestra/orchestra.component')
      .then(m => m.OrchestraComponentR1),
    title: 'Agent Orchestra - AI Crisis Recovery'
  },
  {
    path: 'approval',
    loadComponent: () => import('./screens-v2/approval/approval.component')
      .then(m => m.ApprovalComponentR1),
    title: 'Human Approval Gateway - AI Crisis Recovery'
  },
  {
    path: 'execution',
    loadComponent: () => import('./screens-v2/execution/execution.component')
      .then(m => m.ExecutionComponentR1),
    title: 'Recovery Execution - AI Crisis Recovery'
  },
  {
    path: 'results',
    loadComponent: () => import('./screens-v2/results/results.component')
      .then(m => m.ResultsComponentR1),
    title: 'Results Dashboard - AI Crisis Recovery'
  }
];
