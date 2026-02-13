import { Component, ChangeDetectionStrategy, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AIAgent } from '../../../models/scenario1.models';

@Component({
  selector: 'app-agent-card-r1',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="agent-card" [class.agent-active]="agent.status === 'ACTIVE'" [class.agent-complete]="agent.status === 'COMPLETE'">
      <div class="agent-header">
        <div class="agent-icon">
          <span class="material-icons">{{ getAgentIcon() }}</span>
        </div>
        <div class="agent-info">
          <h4 class="agent-name">{{ agent.name }}</h4>
          <p class="agent-status">{{ agent.currentTask }}</p>
        </div>
        <div class="agent-badge" *ngIf="agent.status === 'COMPLETE'">
          <span class="material-icons">check_circle</span>
        </div>
      </div>

      <div class="agent-progress" *ngIf="agent.status === 'ACTIVE'">
        <div class="progress-bar">
          <div class="progress-fill" [style.width.%]="agent.progress"></div>
        </div>
        <span class="progress-text">{{ agent.progress }}%</span>
      </div>

      <div class="agent-findings" *ngIf="agent.findings.length > 0">
        <div class="finding-item" *ngFor="let finding of agent.findings">
          <span class="material-icons finding-icon">lightbulb</span>
          <p class="finding-text">{{ finding.summary }}</p>
          <span class="confidence-badge" *ngIf="finding.confidence">{{ finding.confidence }}%</span>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .agent-card {
      background: white;
      border-radius: 12px;
      padding: 16px;
      border: 1px solid rgba(226, 232, 240, 0.8);
      transition: all 0.3s ease;

      &.agent-active {
        border-color: #3b82f6;
        box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
      }

      &.agent-complete {
        border-color: #10b981;
      }
    }

    .agent-header {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 12px;
    }

    .agent-icon {
      width: 40px;
      height: 40px;
      border-radius: 10px;
      background: var(--success-green);
      display: flex;
      align-items: center;
      justify-content: center;

      .material-icons {
        font-size: 22px;
        color: white;
      }
    }

    .agent-complete .agent-icon {
      background: linear-gradient(135deg, #10b981 0%, #059669 100%);
    }

    .agent-info {
      flex: 1;
    }

    .agent-name {
      font-size: 13px;
      font-weight: 600;
      color: #1e293b;
      margin: 0 0 4px 0;
    }

    .agent-status {
      font-size: 11px;
      color: rgba(100, 116, 139, 0.8);
      margin: 0;
    }

    .agent-badge {
      .material-icons {
        font-size: 24px;
        color: #10b981;
      }
    }

    .agent-progress {
      margin-bottom: 12px;
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .progress-bar {
      flex: 1;
      height: 6px;
      background: rgba(226, 232, 240, 0.5);
      border-radius: 3px;
      overflow: hidden;
    }

    .progress-fill {
      height: 100%;
      background: linear-gradient(90deg, #3b82f6 0%, #1e40af 100%);
      transition: width 0.3s ease;
      border-radius: 3px;
    }

    .progress-text {
      font-size: 12px;
      font-weight: 700;
      color: #1e293b;
      min-width: 40px;
      text-align: right;
    }

    .agent-findings {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .finding-item {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 10px;
      background: rgba(249, 250, 251, 0.8);
      border-radius: 8px;
      border: 1px solid rgba(226, 232, 240, 0.5);
    }

    .finding-icon {
      font-size: 18px;
      color: #f59e0b;
      flex-shrink: 0;
    }

    .finding-text {
      flex: 1;
      font-size: 11px;
      color: #1e293b;
      margin: 0;
      line-height: 1.4;
    }

    .confidence-badge {
      background: rgba(59, 130, 246, 0.1);
      color: #1e40af;
      padding: 3px 8px;
      border-radius: 6px;
      font-size: 10px;
      font-weight: 700;
      flex-shrink: 0;
    }
  `]
})
export class AgentCardComponentR1 {
  @Input() agent!: AIAgent;

  getAgentIcon(): string {
    const iconMap: { [key: string]: string } = {
      'ORCHESTRATOR': 'hub',
      'ANOMALY_DETECTOR': 'radar',
      'FORENSIC': 'search',
      'STRATEGIST': 'psychology',
      'DEPENDENCY_MAPPER': 'device_hub',
      'COMPLIANCE': 'gavel'
    };
    return iconMap[this.agent.type] || 'smart_toy';
  }
}
