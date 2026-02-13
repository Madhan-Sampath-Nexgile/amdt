import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { AgenticOrchestrationServiceR1 } from '../../services/agentic-orchestration.service';
import { RecoveryPlan, RecoveryStep, Checkpoint, TimelineEvent } from '../../models/agentic-system.models';

@Component({
  selector: 'app-execution-r1',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './execution.component.html',
  styleUrls: ['./execution.component.scss']
})
export class ExecutionComponentR1 implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  recoveryPlan: RecoveryPlan | null = null;
  timeline: TimelineEvent[] = [];

  // System metrics for UI display
  systemMetrics = {
    cpuUsage: 45,
    memoryUsage: 62,
    latency: 23,
    networkIO: '125 MB/s'
  };

  // Active agents for UI display
  activeAgents: Array<{ name: string; state: string; icon: string; action: string }> = [
    { name: 'Orchestrator', state: 'active', icon: 'hub', action: 'Coordinating' },
    { name: 'Recovery', state: 'active', icon: 'restore', action: 'Executing' },
    { name: 'Validation', state: 'idle', icon: 'verified', action: 'Waiting' },
    { name: 'Monitoring', state: 'active', icon: 'monitor_heart', action: 'Monitoring' }
  ];

  // Topology nodes for visualization
  topologyNodes: Array<{ name: string; status: string; icon: string; health: number }> = [
    { name: 'PLC-001', status: 'healthy', icon: 'memory', health: 98 },
    { name: 'SCADA-001', status: 'healthy', icon: 'dns', health: 95 },
    { name: 'HMI-001', status: 'recovering', icon: 'touch_app', health: 72 },
    { name: 'Gateway-001', status: 'healthy', icon: 'router', health: 100 }
  ];

  // Compliance tracking
  complianceTracking: Array<{ name: string; standard: string; status: string; progress: number }> = [
    { name: 'IEC 62443', standard: 'IEC 62443', status: 'compliant', progress: 100 },
    { name: 'NIST CSF', standard: 'NIST CSF', status: 'in-progress', progress: 75 },
    { name: 'FDA 21 CFR', standard: 'FDA 21 CFR', status: 'pending', progress: 50 }
  ];

  constructor(
    private orchestrationService: AgenticOrchestrationServiceR1,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.orchestrationService.recoveryPlan$
      .pipe(takeUntil(this.destroy$))
      .subscribe(plan => {
        this.recoveryPlan = plan;
        this.cdr.detectChanges();
      });

    this.orchestrationService.timeline$
      .pipe(takeUntil(this.destroy$))
      .subscribe(t => {
        this.timeline = t.slice(-10).reverse();
        this.cdr.detectChanges();
      });

    this.orchestrationService.uiState$
      .pipe(takeUntil(this.destroy$))
      .subscribe(state => {
        if (state.currentScreen === 'RESULTS') {
          this.router.navigate(['/scenario1-r/results']);
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  getStepStatusClass(status: string): string {
    const classes: Record<string, string> = {
      'PENDING': 'step-pending',
      'READY': 'step-ready',
      'IN_PROGRESS': 'step-progress',
      'VALIDATING': 'step-validating',
      'COMPLETED': 'step-completed',
      'FAILED': 'step-failed',
      'ROLLED_BACK': 'step-rollback'
    };
    return classes[status] || '';
  }

  getStepStatusIcon(status: string): string {
    const icons: Record<string, string> = {
      'PENDING': 'hourglass_empty',
      'READY': 'play_circle_outline',
      'IN_PROGRESS': 'sync',
      'VALIDATING': 'fact_check',
      'COMPLETED': 'check_circle',
      'FAILED': 'error',
      'ROLLED_BACK': 'undo'
    };
    return icons[status] || 'help';
  }

  getCheckpointStatusClass(status: string): string {
    const classes: Record<string, string> = {
      'PENDING': 'cp-pending',
      'REACHED': 'cp-reached',
      'APPROVED': 'cp-approved',
      'FAILED': 'cp-failed'
    };
    return classes[status] || '';
  }

  getCompletedStepsCount(): number {
    return this.recoveryPlan?.steps.filter(s => s.status === 'COMPLETED').length || 0;
  }

  getTotalProgress(): number {
    if (!this.recoveryPlan) return 0;
    const completed = this.getCompletedStepsCount();
    const inProgress = this.recoveryPlan.steps.find(s => s.status === 'IN_PROGRESS');
    const progress = (completed / this.recoveryPlan.steps.length) * 100;
    if (inProgress) {
      return progress + (inProgress.progress / this.recoveryPlan.steps.length);
    }
    return progress;
  }

  formatTime(date: Date): string {
    return new Date(date).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  }

  trackStepById(index: number, step: RecoveryStep): string {
    return step.id;
  }

  trackCheckpointById(index: number, cp: Checkpoint): string {
    return cp.id;
  }

  trackEventById(index: number, event: TimelineEvent): string {
    return event.id;
  }

  getMetricClass(value: number): string {
    if (value >= 80) return 'metric-critical';
    if (value >= 60) return 'metric-warning';
    return 'metric-normal';
  }

  getStepDuration(step: RecoveryStep): string {
    if (!step.startTime) return '--';
    const end = step.endTime || new Date();
    const duration = end.getTime() - new Date(step.startTime).getTime();
    const seconds = Math.floor(duration / 1000);
    if (seconds < 60) return `${seconds}s`;
    const minutes = Math.floor(seconds / 60);
    return `${minutes}m ${seconds % 60}s`;
  }

  getPassedCheckpointsCount(): number {
    if (!this.recoveryPlan) return 0;
    return this.recoveryPlan.checkpoints.filter(
      cp => cp.status === 'REACHED' || cp.status === 'APPROVED'
    ).length;
  }
}
