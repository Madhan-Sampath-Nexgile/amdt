import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { AgenticOrchestrationServiceR1 } from '../../services/agentic-orchestration.service';
import {
  Decision,
  DecisionOption,
  ApprovalRequest,
  RecoveryPlan,
  ScenarioInput
} from '../../models/agentic-system.models';

@Component({
  selector: 'app-approval-r1',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './approval.component.html',
  styleUrls: ['./approval.component.scss']
})
export class ApprovalComponentR1 implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  decision: Decision | null = null;
  approvalRequest: ApprovalRequest | null = null;
  recoveryPlan: RecoveryPlan | null = null;
  scenarioInput: ScenarioInput | null = null;
  selectedOptionId: string | null = null;

  approverName = 'Sarah Chen';
  approvalComments = '';
  showRejectDialog = false;
  rejectReason = '';

  // Risk Analysis Data
  riskFactors = [
    { name: 'Data Loss', score: 2.3, severity: 'low' },
    { name: 'Production Delay', score: 4.7, severity: 'medium' },
    { name: 'System Instability', score: 3.1, severity: 'low' },
    { name: 'Compliance Violation', score: 1.8, severity: 'low' },
    { name: 'Cost Overrun', score: 5.2, severity: 'medium' },
    { name: 'Rollback Failure', score: 2.9, severity: 'low' }
  ];

  // Monte Carlo Distribution Bars
  distributionBars = [
    { height: 15, label: '60-65%', value: 3, class: 'bar-low' },
    { height: 25, label: '65-70%', value: 7, class: 'bar-low' },
    { height: 45, label: '70-75%', value: 12, class: 'bar-medium' },
    { height: 75, label: '75-80%', value: 22, class: 'bar-medium' },
    { height: 95, label: '80-85%', value: 28, class: 'bar-high' },
    { height: 80, label: '85-90%', value: 18, class: 'bar-high' },
    { height: 40, label: '90-95%', value: 8, class: 'bar-medium' },
    { height: 15, label: '95-100%', value: 2, class: 'bar-low' }
  ];

  // MCDA Criteria
  mcdaCriteria = [
    { name: 'Success Probability', weight: 40, score: 87.3 },
    { name: 'Cost Efficiency', weight: 25, score: 78.5 },
    { name: 'Time to Recovery', weight: 20, score: 92.1 },
    { name: 'Risk Mitigation', weight: 15, score: 85.7 }
  ];

  // Compliance Requirements
  complianceRequirements = [
    { standard: 'FDA 21 CFR Part 11', requirement: 'Electronic signatures required', status: 'met' },
    { standard: 'ISO 27001', requirement: 'Data integrity verification', status: 'met' },
    { standard: 'IEC 62443', requirement: 'OT security assessment', status: 'met' },
    { standard: 'GxP', requirement: 'Audit trail documentation', status: 'met' }
  ];

  constructor(
    private orchestrationService: AgenticOrchestrationServiceR1,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.orchestrationService.activeDecision$
      .pipe(takeUntil(this.destroy$))
      .subscribe(d => {
        this.decision = d;
        if (d?.selectedOption) {
          this.selectedOptionId = d.selectedOption;
        }
      });

    this.orchestrationService.approvalRequest$
      .pipe(takeUntil(this.destroy$))
      .subscribe(r => this.approvalRequest = r);

    this.orchestrationService.recoveryPlan$
      .pipe(takeUntil(this.destroy$))
      .subscribe(p => this.recoveryPlan = p);

    this.orchestrationService.scenarioInput$
      .pipe(takeUntil(this.destroy$))
      .subscribe(s => this.scenarioInput = s);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  selectOption(optionId: string): void {
    this.selectedOptionId = optionId;
  }

  getSelectedOption(): DecisionOption | undefined {
    return this.decision?.options.find(o => o.id === this.selectedOptionId);
  }

  approve(): void {
    console.log('[ApprovalComponentR1] approve() called');
    console.log('[ApprovalComponentR1] selectedOptionId:', this.selectedOptionId);
    console.log('[ApprovalComponentR1] approverName:', this.approverName);
    console.log('[ApprovalComponentR1] approvalComments:', this.approvalComments);

    if (!this.selectedOptionId) {
      console.error('[ApprovalComponentR1] ERROR: No option selected for approval');
      alert('Please select a recovery strategy before approving');
      return;
    }

    console.log('[ApprovalComponentR1] Calling orchestrationService.approveRecoveryPlan...');
    try {
      this.orchestrationService.approveRecoveryPlan(
        this.approverName,
        this.approvalComments,
        this.selectedOptionId
      );
      console.log('[ApprovalComponentR1] approveRecoveryPlan called successfully');

      // Navigate to execution screen
      console.log('[ApprovalComponentR1] Navigating to /scenario1/execution');
      setTimeout(() => {
        this.router.navigate(['/scenario1-r/execution']);
      }, 100);
    } catch (error) {
      console.error('[ApprovalComponentR1] ERROR calling approveRecoveryPlan:', error);
      alert('Error approving plan: ' + error);
    }
  }

  openRejectDialog(): void {
    this.showRejectDialog = true;
  }

  closeRejectDialog(): void {
    this.showRejectDialog = false;
    this.rejectReason = '';
  }

  reject(): void {
    if (this.rejectReason.trim()) {
      this.orchestrationService.rejectRecoveryPlan(this.approverName, this.rejectReason);
      this.closeRejectDialog();
    }
  }

  getRiskClass(risk: string): string {
    const classes: Record<string, string> = {
      'LOW': 'risk-low',
      'MEDIUM': 'risk-medium',
      'HIGH': 'risk-high'
    };
    return classes[risk] || '';
  }

  getRiskIcon(risk: string): string {
    const icons: Record<string, string> = {
      'LOW': 'check_circle',
      'MEDIUM': 'warning',
      'HIGH': 'error'
    };
    return icons[risk] || 'help';
  }

  formatCurrency(value: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0
    }).format(value);
  }

  formatTime(minutes: number): string {
    if (minutes < 60) {
      return `${minutes} min`;
    }
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  }

  getDeadlineCountdown(): string {
    if (!this.approvalRequest?.deadline) return '';
    const now = new Date();
    const deadline = new Date(this.approvalRequest.deadline);
    const diff = deadline.getTime() - now.getTime();
    const minutes = Math.floor(diff / 60000);
    const seconds = Math.floor((diff % 60000) / 1000);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  }

  trackOptionById(index: number, option: DecisionOption): string {
    return option.id;
  }

  trackStepById(index: number, step: any): string {
    return step.id;
  }
}
