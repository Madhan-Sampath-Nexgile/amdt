import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { trigger, transition, style, animate } from '@angular/animations';
import {
  SelfHealingSystem,
  SelfHealingCapability,
  AutoRemediation,
  LearningEntry,
  SelfHealingMetrics
} from '../../../models/agentic-system.models';

@Component({
  selector: 'app-self-healing-dashboard-r1',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="self-healing-dashboard">
      <!-- Header -->
      <div class="dashboard-header">
        <div class="header-content">
          <div class="title-section">
            <span class="material-icons">healing</span>
            <div class="title-text">
              <h3>Self-Healing Infrastructure</h3>
              <span class="subtitle">Autonomous Recovery System</span>
            </div>
          </div>
          <div class="system-status" [class]="system.status.toLowerCase()">
            <span class="status-pulse"></span>
            <span class="status-text">{{ formatStatus(system.status) }}</span>
          </div>
        </div>
        <div class="header-controls">
          <label class="toggle-switch">
            <input
              type="checkbox"
              [checked]="system.autoRecoveryEnabled"
              (change)="toggleAutoRecovery()">
            <span class="toggle-slider"></span>
            <span class="toggle-label">Auto Recovery</span>
          </label>
          <div class="confidence-display">
            <span class="label">Confidence Threshold</span>
            <span class="value">{{ system.confidenceThreshold }}%</span>
          </div>
        </div>
      </div>

      <!-- Metrics Overview -->
      <div class="metrics-row">
        <div class="metric-card success">
          <div class="metric-icon">
            <span class="material-icons">check_circle</span>
          </div>
          <div class="metric-content">
            <span class="metric-value">{{ system.metrics.successfulRemediations }}</span>
            <span class="metric-label">Auto-Resolved</span>
          </div>
          <div class="metric-trend positive">
            <span class="material-icons">trending_up</span>
            {{ getSuccessRate() | number:'1.0-0' }}%
          </div>
        </div>

        <div class="metric-card time">
          <div class="metric-icon">
            <span class="material-icons">timer</span>
          </div>
          <div class="metric-content">
            <span class="metric-value">{{ system.metrics.avgRecoveryTime | number:'1.0-0' }}s</span>
            <span class="metric-label">Avg Recovery</span>
          </div>
          <div class="metric-trend positive">
            <span class="material-icons">trending_down</span>
            vs Manual
          </div>
        </div>

        <div class="metric-card cost">
          <div class="metric-icon">
            <span class="material-icons">savings</span>
          </div>
          <div class="metric-content">
            <span class="metric-value">\${{ system.metrics.costSaved | number:'1.0-0' }}</span>
            <span class="metric-label">Cost Saved</span>
          </div>
        </div>

        <div class="metric-card accuracy">
          <div class="metric-icon">
            <span class="material-icons">psychology</span>
          </div>
          <div class="metric-content">
            <span class="metric-value">{{ system.metrics.learningAccuracy | number:'1.0-0' }}%</span>
            <span class="metric-label">Learning Accuracy</span>
          </div>
        </div>
      </div>

      <!-- Active Remediations -->
      <div class="active-remediations" *ngIf="system.activeRemediations.length > 0">
        <div class="section-header">
          <span class="material-icons rotating">autorenew</span>
          <h4>Active Remediations</h4>
          <span class="badge">{{ system.activeRemediations.length }}</span>
        </div>
        <div class="remediation-list">
          <div
            *ngFor="let remediation of system.activeRemediations"
            class="remediation-card"
            [class]="remediation.status.toLowerCase()"
            [@cardEnter]>
            <div class="remediation-header">
              <div class="capability-info">
                <span class="capability-icon">
                  <span class="material-icons">{{ getRemediationIcon(remediation.status) }}</span>
                </span>
                <div class="capability-text">
                  <span class="capability-name">{{ remediation.capability }}</span>
                  <span class="triggered-at">Started {{ formatTimeAgo(remediation.startTime) }}</span>
                </div>
              </div>
              <div class="remediation-status" [class]="remediation.status.toLowerCase()">
                {{ formatRemediationStatus(remediation.status) }}
              </div>
            </div>

            <div class="affected-resources">
              <span class="resources-label">Affected Resources:</span>
              <div class="resource-tags">
                <span class="resource-tag" *ngFor="let resource of remediation.affectedResources.slice(0, 3)">
                  {{ resource }}
                </span>
                <span class="more-resources" *ngIf="remediation.affectedResources.length > 3">
                  +{{ remediation.affectedResources.length - 3 }} more
                </span>
              </div>
            </div>

            <div class="actions-progress">
              <div class="progress-header">
                <span>Actions Progress</span>
                <span>{{ getActionsCompleted(remediation) }}/{{ remediation.actionsExecuted.length }}</span>
              </div>
              <div class="progress-bar">
                <div class="progress-fill" [style.width.%]="getActionsProgress(remediation)"></div>
              </div>
              <div class="action-items">
                <div
                  *ngFor="let action of remediation.actionsExecuted"
                  class="action-item"
                  [class]="action.status.toLowerCase()">
                  <span class="material-icons">
                    {{ action.status === 'SUCCESS' ? 'check' :
                       action.status === 'FAILED' ? 'close' : 'pending' }}
                  </span>
                  <span class="action-name">{{ action.actionName }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Capabilities -->
      <div class="capabilities-section">
        <div class="section-header">
          <span class="material-icons">build_circle</span>
          <h4>Self-Healing Capabilities</h4>
        </div>
        <div class="capabilities-grid">
          <div
            *ngFor="let cap of system.capabilities"
            class="capability-card"
            [class.requires-approval]="cap.requiresApproval"
            (click)="capabilitySelected.emit(cap)">
            <div class="cap-header">
              <span class="cap-name">{{ cap.name }}</span>
              <span class="risk-badge" [class]="cap.riskLevel.toLowerCase()">
                {{ cap.riskLevel }}
              </span>
            </div>
            <p class="cap-description">{{ cap.description }}</p>
            <div class="cap-stats">
              <div class="stat">
                <span class="stat-value">{{ cap.successRate | number:'1.0-0' }}%</span>
                <span class="stat-label">Success</span>
              </div>
              <div class="stat">
                <span class="stat-value">{{ cap.avgExecutionTime | number:'1.0-0' }}s</span>
                <span class="stat-label">Avg Time</span>
              </div>
              <div class="stat">
                <span class="stat-value">{{ cap.remediationActions.length }}</span>
                <span class="stat-label">Actions</span>
              </div>
            </div>
            <div class="cap-footer">
              <div class="trigger-count">
                <span class="material-icons">bolt</span>
                <span>{{ cap.triggerConditions.length }} triggers</span>
              </div>
              <span class="approval-badge" *ngIf="cap.requiresApproval">
                <span class="material-icons">verified_user</span>
                Approval Required
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- Learning History -->
      <div class="learning-section" *ngIf="system.learningHistory.length > 0">
        <div class="section-header">
          <span class="material-icons">school</span>
          <h4>Learning History</h4>
          <span class="learning-badge">{{ system.learningHistory.length }} patterns learned</span>
        </div>
        <div class="learning-list">
          <div
            *ngFor="let entry of system.learningHistory.slice(0, 5)"
            class="learning-entry"
            [class]="entry.outcome.toLowerCase()">
            <div class="entry-icon">
              <span class="material-icons">
                {{ entry.outcome === 'SUCCESS' ? 'lightbulb' : 'report_problem' }}
              </span>
            </div>
            <div class="entry-content">
              <div class="entry-header">
                <span class="pattern">{{ entry.pattern }}</span>
                <span class="confidence-gain" [class.positive]="entry.confidenceGain > 0">
                  {{ entry.confidenceGain > 0 ? '+' : '' }}{{ entry.confidenceGain | number:'1.1-1' }}%
                </span>
              </div>
              <div class="entry-details">
                <span class="event-type">{{ entry.eventType }}</span>
                <span class="divider">•</span>
                <span class="action">{{ entry.action }}</span>
                <span class="divider">•</span>
                <span class="applied-count">Applied {{ entry.appliedCount }}x</span>
              </div>
            </div>
            <div class="outcome-badge" [class]="entry.outcome.toLowerCase()">
              {{ entry.outcome }}
            </div>
          </div>
        </div>
      </div>

      <!-- MTTR Comparison -->
      <div class="mttr-comparison">
        <div class="comparison-header">
          <span class="material-icons">compare_arrows</span>
          <h4>MTTR Comparison</h4>
        </div>
        <div class="comparison-chart">
          <div class="bar-group">
            <div class="bar-label">Self-Healing</div>
            <div class="bar-wrapper">
              <div class="bar self-healing" [style.width.%]="getRelativeMTTR('self')"></div>
            </div>
            <div class="bar-value">{{ system.metrics.mttr | number:'1.0-0' }}s</div>
          </div>
          <div class="bar-group">
            <div class="bar-label">Manual</div>
            <div class="bar-wrapper">
              <div class="bar manual" [style.width.%]="getRelativeMTTR('manual')"></div>
            </div>
            <div class="bar-value">~{{ manualMTTR | number:'1.0-0' }}s</div>
          </div>
        </div>
        <div class="improvement-badge">
          <span class="material-icons">rocket_launch</span>
          <span>{{ getMTTRImprovement() | number:'1.0-0' }}% faster recovery</span>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .self-healing-dashboard {
      background: white;
      border-radius: 12px;
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
      overflow: hidden;
      font-family: 'IBM Plex Sans', sans-serif;
    }

    .dashboard-header {
      background: linear-gradient(135deg, #059669 0%, #10B981 100%);
      color: white;
      padding: 20px;
    }

    .header-content {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 16px;
    }

    .title-section {
      display: flex;
      gap: 12px;
      align-items: center;
    }

    .title-section .material-icons {
      font-size: 32px;
    }

    .title-text h3 {
      margin: 0;
      font-size: 18px;
      font-weight: 600;
    }

    .subtitle {
      font-size: 12px;
      opacity: 0.9;
    }

    .system-status {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 6px 14px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 600;
      background: rgba(255, 255, 255, 0.2);
    }

    .status-pulse {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      animation: statusPulse 2s ease infinite;
    }

    .system-status.active .status-pulse { background: #34D399; }
    .system-status.standby .status-pulse { background: #FBBF24; }
    .system-status.learning .status-pulse { background: #60A5FA; }
    .system-status.executing .status-pulse { background: #F472B6; }
    .system-status.disabled .status-pulse { background: #9CA3AF; }

    @keyframes statusPulse {
      0%, 100% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.5; transform: scale(1.2); }
    }

    .header-controls {
      display: flex;
      align-items: center;
      gap: 24px;
    }

    .toggle-switch {
      display: flex;
      align-items: center;
      gap: 10px;
      cursor: pointer;
    }

    .toggle-switch input {
      display: none;
    }

    .toggle-slider {
      width: 44px;
      height: 24px;
      background: rgba(255, 255, 255, 0.3);
      border-radius: 12px;
      position: relative;
      transition: all 0.3s ease;
    }

    .toggle-slider::before {
      content: '';
      position: absolute;
      top: 2px;
      left: 2px;
      width: 20px;
      height: 20px;
      background: white;
      border-radius: 50%;
      transition: all 0.3s ease;
    }

    .toggle-switch input:checked + .toggle-slider {
      background: #34D399;
    }

    .toggle-switch input:checked + .toggle-slider::before {
      transform: translateX(20px);
    }

    .toggle-label {
      font-size: 12px;
      font-weight: 500;
    }

    .confidence-display {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
    }

    .confidence-display .label {
      font-size: 10px;
      opacity: 0.9;
    }

    .confidence-display .value {
      font-size: 18px;
      font-weight: 700;
    }

    .metrics-row {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 16px;
      padding: 20px;
      background: #F9FAFB;
    }

    .metric-card {
      background: white;
      border-radius: 10px;
      padding: 16px;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 12px;
      border: 1px solid #E5E7EB;
    }

    .metric-icon {
      width: 44px;
      height: 44px;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .metric-card.success .metric-icon { background: #D1FAE5; color: #059669; }
    .metric-card.time .metric-icon { background: #DBEAFE; color: #1E40AF; }
    .metric-card.cost .metric-icon { background: #FEF3C7; color: #D97706; }
    .metric-card.accuracy .metric-icon { background: #F3E8FF; color: #7C3AED; }

    .metric-content {
      flex: 1;
    }

    .metric-value {
      display: block;
      font-size: 20px;
      font-weight: 700;
      color: #1F2937;
    }

    .metric-label {
      font-size: 11px;
      color: #6B7280;
    }

    .metric-trend {
      display: flex;
      align-items: center;
      gap: 4px;
      font-size: 11px;
      padding: 4px 8px;
      border-radius: 4px;
    }

    .metric-trend.positive {
      background: #D1FAE5;
      color: #059669;
    }

    .metric-trend .material-icons {
      font-size: 14px;
    }

    /* Active Remediations */
    .active-remediations {
      padding: 20px;
      background: #FEF3C7;
      border-top: 1px solid #FCD34D;
    }

    .section-header {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 16px;
    }

    .section-header .material-icons {
      font-size: 20px;
      color: #D97706;
    }

    .section-header .material-icons.rotating {
      animation: rotate 2s linear infinite;
    }

    @keyframes rotate {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }

    .section-header h4 {
      margin: 0;
      font-size: 14px;
      font-weight: 600;
      color: #92400E;
    }

    .badge {
      background: #D97706;
      color: white;
      font-size: 11px;
      padding: 2px 8px;
      border-radius: 10px;
    }

    .remediation-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .remediation-card {
      background: white;
      border-radius: 10px;
      padding: 16px;
      border: 1px solid #FCD34D;
    }

    .remediation-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 12px;
    }

    .capability-info {
      display: flex;
      gap: 10px;
      align-items: center;
    }

    .capability-icon {
      width: 36px;
      height: 36px;
      border-radius: 8px;
      background: #FEF3C7;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #D97706;
    }

    .capability-name {
      font-weight: 600;
      font-size: 13px;
      color: #1F2937;
      display: block;
    }

    .triggered-at {
      font-size: 11px;
      color: #6B7280;
    }

    .remediation-status {
      font-size: 11px;
      padding: 4px 10px;
      border-radius: 4px;
      font-weight: 500;
      text-transform: uppercase;
    }

    .remediation-status.executing { background: #DBEAFE; color: #1E40AF; }
    .remediation-status.validating { background: #FEF3C7; color: #D97706; }
    .remediation-status.success { background: #D1FAE5; color: #059669; }
    .remediation-status.failed { background: #FEE2E2; color: #DC2626; }
    .remediation-status.pending { background: #E5E7EB; color: #4B5563; }

    .affected-resources {
      margin-bottom: 12px;
    }

    .resources-label {
      font-size: 11px;
      color: #6B7280;
      display: block;
      margin-bottom: 6px;
    }

    .resource-tags {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }

    .resource-tag {
      font-size: 11px;
      background: #F3F4F6;
      color: #374151;
      padding: 4px 8px;
      border-radius: 4px;
    }

    .more-resources {
      font-size: 11px;
      color: #6B7280;
    }

    .actions-progress {
      background: #F9FAFB;
      border-radius: 8px;
      padding: 12px;
    }

    .progress-header {
      display: flex;
      justify-content: space-between;
      font-size: 12px;
      margin-bottom: 8px;
    }

    .progress-header span:first-child {
      font-weight: 500;
      color: #374151;
    }

    .progress-header span:last-child {
      color: #6B7280;
    }

    .progress-bar {
      height: 6px;
      background: #E5E7EB;
      border-radius: 3px;
      overflow: hidden;
      margin-bottom: 10px;
    }

    .progress-fill {
      height: 100%;
      background: linear-gradient(90deg, #059669 0%, #10B981 100%);
      border-radius: 3px;
      transition: width 0.5s ease;
    }

    .action-items {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    .action-item {
      display: flex;
      align-items: center;
      gap: 4px;
      font-size: 11px;
      padding: 4px 8px;
      border-radius: 4px;
      background: white;
      border: 1px solid #E5E7EB;
    }

    .action-item.success { border-color: #10B981; color: #059669; }
    .action-item.failed { border-color: #EF4444; color: #DC2626; }
    .action-item.executing { border-color: #3B82F6; color: #1E40AF; }

    .action-item .material-icons {
      font-size: 14px;
    }

    /* Capabilities */
    .capabilities-section {
      padding: 20px;
    }

    .capabilities-section .section-header .material-icons {
      color: #3B82F6;
    }

    .capabilities-section .section-header h4 {
      color: #1F2937;
    }

    .capabilities-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 12px;
    }

    .capability-card {
      background: #F9FAFB;
      border-radius: 10px;
      padding: 16px;
      border: 1px solid #E5E7EB;
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .capability-card:hover {
      border-color: #3B82F6;
      box-shadow: 0 4px 12px rgba(59, 130, 246, 0.1);
    }

    .capability-card.requires-approval {
      border-left: 3px solid #F59E0B;
    }

    .cap-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;
    }

    .cap-name {
      font-size: 13px;
      font-weight: 600;
      color: #1F2937;
    }

    .risk-badge {
      font-size: 10px;
      padding: 2px 8px;
      border-radius: 4px;
      font-weight: 500;
      text-transform: uppercase;
    }

    .risk-badge.low { background: #D1FAE5; color: #059669; }
    .risk-badge.medium { background: #FEF3C7; color: #D97706; }
    .risk-badge.high { background: #FEE2E2; color: #DC2626; }

    .cap-description {
      font-size: 12px;
      color: #6B7280;
      margin: 0 0 12px;
      line-height: 1.4;
    }

    .cap-stats {
      display: flex;
      gap: 16px;
      margin-bottom: 12px;
    }

    .stat {
      display: flex;
      flex-direction: column;
    }

    .stat-value {
      font-size: 16px;
      font-weight: 700;
      color: #1F2937;
    }

    .stat-label {
      font-size: 10px;
      color: #9CA3AF;
    }

    .cap-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-top: 12px;
      border-top: 1px solid #E5E7EB;
    }

    .trigger-count {
      display: flex;
      align-items: center;
      gap: 4px;
      font-size: 11px;
      color: #6B7280;
    }

    .trigger-count .material-icons {
      font-size: 14px;
    }

    .approval-badge {
      display: flex;
      align-items: center;
      gap: 4px;
      font-size: 10px;
      color: #D97706;
    }

    .approval-badge .material-icons {
      font-size: 14px;
    }

    /* Learning Section */
    .learning-section {
      padding: 20px;
      background: #F9FAFB;
      border-top: 1px solid #E5E7EB;
    }

    .learning-section .section-header .material-icons {
      color: #7C3AED;
    }

    .learning-section .section-header h4 {
      color: #1F2937;
    }

    .learning-badge {
      margin-left: auto;
      font-size: 11px;
      background: #F3E8FF;
      color: #7C3AED;
      padding: 4px 10px;
      border-radius: 10px;
    }

    .learning-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .learning-entry {
      display: flex;
      align-items: center;
      gap: 12px;
      background: white;
      border-radius: 8px;
      padding: 12px;
      border: 1px solid #E5E7EB;
    }

    .entry-icon {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .learning-entry.success .entry-icon {
      background: #D1FAE5;
      color: #059669;
    }

    .learning-entry.failure .entry-icon {
      background: #FEE2E2;
      color: #DC2626;
    }

    .entry-content {
      flex: 1;
    }

    .entry-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 4px;
    }

    .pattern {
      font-size: 12px;
      font-weight: 600;
      color: #1F2937;
    }

    .confidence-gain {
      font-size: 11px;
      font-weight: 600;
      color: #DC2626;
    }

    .confidence-gain.positive {
      color: #059669;
    }

    .entry-details {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 11px;
      color: #6B7280;
    }

    .divider {
      color: #D1D5DB;
    }

    .outcome-badge {
      font-size: 10px;
      padding: 4px 10px;
      border-radius: 4px;
      font-weight: 500;
      text-transform: uppercase;
    }

    .outcome-badge.success { background: #D1FAE5; color: #059669; }
    .outcome-badge.failure { background: #FEE2E2; color: #DC2626; }

    /* MTTR Comparison */
    .mttr-comparison {
      padding: 20px;
      border-top: 1px solid #E5E7EB;
    }

    .comparison-header {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 16px;
    }

    .comparison-header .material-icons {
      color: #1E40AF;
    }

    .comparison-header h4 {
      margin: 0;
      font-size: 14px;
      font-weight: 600;
      color: #1F2937;
    }

    .comparison-chart {
      margin-bottom: 16px;
    }

    .bar-group {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 10px;
    }

    .bar-label {
      width: 80px;
      font-size: 12px;
      color: #6B7280;
    }

    .bar-wrapper {
      flex: 1;
      height: 24px;
      background: #E5E7EB;
      border-radius: 4px;
      overflow: hidden;
    }

    .bar {
      height: 100%;
      border-radius: 4px;
      transition: width 0.5s ease;
    }

    .bar.self-healing {
      background: linear-gradient(90deg, #059669 0%, #10B981 100%);
    }

    .bar.manual {
      background: linear-gradient(90deg, #DC2626 0%, #EF4444 100%);
    }

    .bar-value {
      width: 60px;
      font-size: 13px;
      font-weight: 600;
      color: #374151;
      text-align: right;
    }

    .improvement-badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      background: #D1FAE5;
      color: #059669;
      padding: 8px 14px;
      border-radius: 20px;
      font-size: 13px;
      font-weight: 600;
    }
  `],
  animations: [
    trigger('cardEnter', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(-10px)' }),
        animate('300ms ease-out', style({ opacity: 1, transform: 'translateY(0)' }))
      ])
    ])
  ]
})
export class SelfHealingDashboardComponentR1 {
  @Input() system!: SelfHealingSystem;
  @Output() autoRecoveryToggled = new EventEmitter<boolean>();
  @Output() capabilitySelected = new EventEmitter<SelfHealingCapability>();

  manualMTTR = 1800; // 30 minutes baseline for manual recovery

  toggleAutoRecovery(): void {
    this.system.autoRecoveryEnabled = !this.system.autoRecoveryEnabled;
    this.autoRecoveryToggled.emit(this.system.autoRecoveryEnabled);
  }

  formatStatus(status: string): string {
    return status.charAt(0) + status.slice(1).toLowerCase();
  }

  getSuccessRate(): number {
    const total = this.system.metrics.totalRemediations;
    if (total === 0) return 0;
    return (this.system.metrics.successfulRemediations / total) * 100;
  }

  getRemediationIcon(status: string): string {
    const iconMap: Record<string, string> = {
      'PENDING': 'schedule',
      'EXECUTING': 'sync',
      'VALIDATING': 'fact_check',
      'SUCCESS': 'check_circle',
      'FAILED': 'error',
      'ROLLED_BACK': 'replay'
    };
    return iconMap[status] || 'help';
  }

  formatRemediationStatus(status: string): string {
    return status.split('_').map(w => w.charAt(0) + w.slice(1).toLowerCase()).join(' ');
  }

  formatTimeAgo(date: Date): string {
    const now = new Date();
    const diff = Math.floor((now.getTime() - new Date(date).getTime()) / 1000);

    if (diff < 60) return `${diff}s ago`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    return `${Math.floor(diff / 3600)}h ago`;
  }

  getActionsCompleted(remediation: AutoRemediation): number {
    return remediation.actionsExecuted.filter(a => a.status === 'SUCCESS').length;
  }

  getActionsProgress(remediation: AutoRemediation): number {
    if (remediation.actionsExecuted.length === 0) return 0;
    return (this.getActionsCompleted(remediation) / remediation.actionsExecuted.length) * 100;
  }

  getRelativeMTTR(type: 'self' | 'manual'): number {
    const max = Math.max(this.system.metrics.mttr, this.manualMTTR);
    if (type === 'self') {
      return (this.system.metrics.mttr / max) * 100;
    }
    return (this.manualMTTR / max) * 100;
  }

  getMTTRImprovement(): number {
    if (this.manualMTTR === 0) return 0;
    return ((this.manualMTTR - this.system.metrics.mttr) / this.manualMTTR) * 100;
  }
}
