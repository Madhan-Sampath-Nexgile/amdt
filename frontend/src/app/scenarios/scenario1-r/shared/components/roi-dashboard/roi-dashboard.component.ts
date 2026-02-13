import { Component, ChangeDetectionStrategy, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AnimatedCounterComponentR1 } from '../animated-counter/animated-counter.component';

interface ROIMetric {
  label: string;
  value: number;
  prefix?: string;
  suffix?: string;
  icon: string;
  color: 'blue' | 'green' | 'purple' | 'orange';
  trend: 'up' | 'down' | 'neutral';
  comparison?: string;
}

@Component({
  selector: 'app-roi-dashboard-r1',
  standalone: true,
  imports: [CommonModule, AnimatedCounterComponentR1],
  template: `
    <div class="roi-dashboard">
      <div class="dashboard-header">
        <div class="header-title">
          <span class="material-icons">trending_up</span>
          <div class="title-content">
            <h2>Business Impact & ROI</h2>
            <p class="subtitle">AI-Powered Crisis Recovery vs Manual Process</p>
          </div>
        </div>
        <div class="roi-score">
          <div class="score-value">{{roiPercentage}}%</div>
          <div class="score-label">ROI First Year</div>
        </div>
      </div>

      <div class="metrics-grid">
        <div *ngFor="let metric of metrics" class="metric-card" [class]="'metric-' + metric.color">
          <div class="metric-header">
            <div class="metric-icon">
              <span class="material-icons">{{metric.icon}}</span>
            </div>
            <div class="metric-trend" [class]="'trend-' + metric.trend">
              <span class="material-icons">
                {{metric.trend === 'up' ? 'arrow_upward' : metric.trend === 'down' ? 'arrow_downward' : 'remove'}}
              </span>
            </div>
          </div>
          <div class="metric-content">
            <app-animated-counter
              [value]="metric.value"
              [prefix]="metric.prefix || ''"
              [suffix]="metric.suffix || ''"
              [decimals]="getDecimals(metric)"
              [duration]="2000"
            ></app-animated-counter>
            <div class="metric-label">{{metric.label}}</div>
            <div class="metric-comparison" *ngIf="metric.comparison">{{metric.comparison}}</div>
          </div>
        </div>
      </div>

      <div class="comparison-section">
        <h3>AI vs Manual Recovery Comparison</h3>
        <div class="comparison-grid">
          <div class="comparison-item ai-recovery">
            <div class="comparison-header">
              <span class="material-icons">psychology</span>
              <h4>AI-Powered Recovery</h4>
            </div>
            <div class="comparison-stats">
              <div class="stat">
                <span class="stat-label">Recovery Time</span>
                <span class="stat-value success">8.7 min</span>
              </div>
              <div class="stat">
                <span class="stat-label">Success Rate</span>
                <span class="stat-value success">98%</span>
              </div>
              <div class="stat">
                <span class="stat-label">Cost per Incident</span>
                <span class="stat-value success">$12,240</span>
              </div>
              <div class="stat">
                <span class="stat-label">Documentation</span>
                <span class="stat-value success">Automatic</span>
              </div>
            </div>
          </div>

          <div class="comparison-item manual-recovery">
            <div class="comparison-header">
              <span class="material-icons">engineering</span>
              <h4>Manual Recovery</h4>
            </div>
            <div class="comparison-stats">
              <div class="stat">
                <span class="stat-label">Recovery Time</span>
                <span class="stat-value danger">2.5 hours</span>
              </div>
              <div class="stat">
                <span class="stat-label">Success Rate</span>
                <span class="stat-value danger">70%</span>
              </div>
              <div class="stat">
                <span class="stat-label">Cost per Incident</span>
                <span class="stat-value danger">$135,000</span>
              </div>
              <div class="stat">
                <span class="stat-label">Documentation</span>
                <span class="stat-value danger">60+ min</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="value-proposition">
        <div class="value-item">
          <span class="material-icons">speed</span>
          <div class="value-content">
            <h4>90% Faster</h4>
            <p>Recovery time reduced from hours to minutes</p>
          </div>
        </div>
        <div class="value-item">
          <span class="material-icons">savings</span>
          <div class="value-content">
            <h4>$282K Saved</h4>
            <p>Per incident cost avoidance</p>
          </div>
        </div>
        <div class="value-item">
          <span class="material-icons">verified</span>
          <div class="value-content">
            <h4>98% Success</h4>
            <p>First-attempt recovery success rate</p>
          </div>
        </div>
        <div class="value-item">
          <span class="material-icons">auto_awesome</span>
          <div class="value-content">
            <h4>100% Automated</h4>
            <p>Compliance documentation generation</p>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .roi-dashboard {
      background: white;
      border-radius: 16px;
      padding: 28px;
      border: 1px solid rgba(226, 232, 240, 0.8);
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.08);
    }

    .dashboard-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 32px;
      padding-bottom: 24px;
      border-bottom: 2px solid rgba(226, 232, 240, 0.5);
    }

    .header-title {
      display: flex;
      align-items: center;
      gap: 16px;

      .material-icons {
        font-size: 48px;
        color: #3b82f6;
      }
    }

    .title-content {
      h2 {
        font-size: 24px;
        font-weight: 700;
        color: #1e293b;
        margin: 0 0 6px 0;
      }

      .subtitle {
        font-size: 14px;
        color: rgba(100, 116, 139, 0.8);
        margin: 0;
      }
    }

    .roi-score {
      text-align: center;
      padding: 20px 32px;
      background: linear-gradient(135deg, #10b981 0%, #059669 100%);
      border-radius: 16px;
      color: white;
      box-shadow: 0 8px 24px rgba(16, 185, 129, 0.3);

      .score-value {
        font-size: 48px;
        font-weight: 700;
        line-height: 1;
        margin-bottom: 8px;
      }

      .score-label {
        font-size: 12px;
        opacity: 0.9;
        text-transform: uppercase;
        letter-spacing: 1px;
      }
    }

    .metrics-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 20px;
      margin-bottom: 32px;

      @media (max-width: 100%) {
        grid-template-columns: repeat(2, 1fr);
      }

      @media (max-width: 768px) {
        grid-template-columns: 1fr;
      }
    }

    .metric-card {
      background: white;
      border-radius: 12px;
      padding: 20px;
      border: 2px solid rgba(226, 232, 240, 0.8);
      transition: all 0.3s ease;

      &:hover {
        transform: translateY(-4px);
        box-shadow: 0 12px 32px rgba(0, 0, 0, 0.12);
      }

      &.metric-blue {
        border-color: rgba(59, 130, 246, 0.3);

        .metric-icon {
          background: var(--success-green);
        }
      }

      &.metric-green {
        border-color: rgba(16, 185, 129, 0.3);

        .metric-icon {
          background: linear-gradient(135deg, #10b981 0%, #059669 100%);
        }
      }

      &.metric-purple {
        border-color: rgba(139, 92, 246, 0.3);

        .metric-icon {
          background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%);
        }
      }

      &.metric-orange {
        border-color: rgba(245, 158, 11, 0.3);

        .metric-icon {
          background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
        }
      }
    }

    .metric-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
    }

    .metric-icon {
      width: 48px;
      height: 48px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;

      .material-icons {
        font-size: 26px;
        color: white;
      }
    }

    .metric-trend {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 32px;
      height: 32px;
      border-radius: 8px;

      &.trend-up {
        background: rgba(16, 185, 129, 0.1);
        color: #059669;
      }

      &.trend-down {
        background: rgba(239, 68, 68, 0.1);
        color: #dc2626;
      }

      &.trend-neutral {
        background: rgba(100, 116, 139, 0.1);
        color: #64748b;
      }

      .material-icons {
        font-size: 20px;
      }
    }

    .metric-content {
      app-animated-counter {
        display: block;
        margin-bottom: 8px;

        ::ng-deep .counter-value {
          font-size: 32px;
          font-weight: 700;
          color: #1e293b;
        }
      }

      .metric-label {
        font-size: 13px;
        color: rgba(100, 116, 139, 0.8);
        margin-bottom: 6px;
      }

      .metric-comparison {
        font-size: 11px;
        color: #059669;
        font-weight: 600;
      }
    }

    .comparison-section {
      margin-bottom: 32px;

      h3 {
        font-size: 18px;
        font-weight: 600;
        color: #1e293b;
        margin: 0 0 20px 0;
      }
    }

    .comparison-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 20px;

      @media (max-width: 768px) {
        grid-template-columns: 1fr;
      }
    }

    .comparison-item {
      border-radius: 12px;
      padding: 24px;
      border: 2px solid;

      &.ai-recovery {
        background: linear-gradient(135deg, rgba(239, 246, 255, 0.8) 0%, rgba(219, 234, 254, 0.8) 100%);
        border-color: #3b82f6;
      }

      &.manual-recovery {
        background: linear-gradient(135deg, rgba(254, 242, 242, 0.8) 0%, rgba(254, 226, 226, 0.8) 100%);
        border-color: #ef4444;
      }
    }

    .comparison-header {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 20px;

      .material-icons {
        font-size: 32px;
      }

      .ai-recovery & {
        color: #1e40af;
      }

      .manual-recovery & {
        color: #dc2626;
      }

      h4 {
        font-size: 16px;
        font-weight: 600;
        margin: 0;
      }
    }

    .comparison-stats {
      display: grid;
      gap: 12px;
    }

    .stat {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 10px 14px;
      background: white;
      border-radius: 8px;

      .stat-label {
        font-size: 12px;
        color: rgba(100, 116, 139, 0.8);
      }

      .stat-value {
        font-size: 14px;
        font-weight: 700;

        &.success {
          color: #059669;
        }

        &.danger {
          color: #dc2626;
        }
      }
    }

    .value-proposition {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 16px;
      padding: 24px;
      background: linear-gradient(135deg, rgba(249, 250, 251, 0.9) 0%, rgba(241, 245, 249, 0.9) 100%);
      border-radius: 12px;

      @media (max-width: 100%) {
        grid-template-columns: repeat(2, 1fr);
      }

      @media (max-width: 768px) {
        grid-template-columns: 1fr;
      }
    }

    .value-item {
      display: flex;
      align-items: center;
      gap: 12px;

      .material-icons {
        font-size: 32px;
        color: #3b82f6;
      }

      .value-content {
        h4 {
          font-size: 16px;
          font-weight: 700;
          color: #1e293b;
          margin: 0 0 4px 0;
        }

        p {
          font-size: 11px;
          color: rgba(100, 116, 139, 0.7);
          margin: 0;
          line-height: 1.4;
        }
      }
    }
  `]
})
export class ROIDashboardComponent implements OnInit {
  @Input() timeSaved: number = 141.22; // minutes
  @Input() costSaved: number = 282440; // dollars
  @Input() successRate: number = 98; // percentage
  @Input() incidentsPerYear: number = 6;

  roiPercentage: number = 850;

  metrics: ROIMetric[] = [];

  ngOnInit(): void {
    this.calculateMetrics();
  }

  private calculateMetrics(): void {
    this.metrics = [
      {
        label: 'Time Saved per Incident',
        value: this.timeSaved,
        suffix: ' min',
        icon: 'schedule',
        color: 'blue',
        trend: 'up',
        comparison: 'vs 150 min manual'
      },
      {
        label: 'Cost Saved per Incident',
        value: this.costSaved,
        prefix: '$',
        icon: 'savings',
        color: 'green',
        trend: 'up',
        comparison: 'vs $135K manual cost'
      },
      {
        label: 'Success Rate',
        value: this.successRate,
        suffix: '%',
        icon: 'verified',
        color: 'purple',
        trend: 'up',
        comparison: 'vs 70% manual rate'
      },
      {
        label: 'Annual Savings',
        value: this.costSaved * this.incidentsPerYear,
        prefix: '$',
        icon: 'trending_up',
        color: 'orange',
        trend: 'up',
        comparison: `${this.incidentsPerYear} incidents/year`
      }
    ];
  }

  getDecimals(metric: ROIMetric): number {
    if (metric.prefix === '$') {
      return 0; // No decimals for dollar amounts
    }
    if (metric.suffix === '%') {
      return 1; // One decimal for percentages
    }
    return 2; // Two decimals for time
  }
}
