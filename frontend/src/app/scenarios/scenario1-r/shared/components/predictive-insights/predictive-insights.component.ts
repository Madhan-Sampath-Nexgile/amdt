import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { trigger, transition, style, animate, stagger, query } from '@angular/animations';
import { PredictiveInsight, PredictionFeature, AnomalyDetection } from '../../../models/agentic-system.models';

@Component({
  selector: 'app-predictive-insights-r1',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="predictive-insights">
      <!-- Header -->
      <div class="insights-header">
        <div class="header-title">
          <span class="material-icons">auto_graph</span>
          <h3>Predictive Analytics</h3>
        </div>
        <div class="header-actions">
          <div class="model-status">
            <span class="status-dot active"></span>
            <span>ML Models Active</span>
          </div>
          <button class="refresh-btn" (click)="refresh.emit()">
            <span class="material-icons">refresh</span>
          </button>
        </div>
      </div>

      <!-- Insights Grid -->
      <div class="insights-grid" [@staggerAnimation]>
        <!-- Active Predictions -->
        <div class="insight-card" *ngFor="let insight of predictions" [class]="insight.type.toLowerCase()">
          <div class="card-header">
            <div class="prediction-type">
              <span class="type-icon">
                <span class="material-icons">{{ getPredictionIcon(insight.type) }}</span>
              </span>
              <div class="type-info">
                <span class="type-name">{{ formatPredictionType(insight.type) }}</span>
                <span class="target-entity">{{ insight.targetEntity }}</span>
              </div>
            </div>
            <div class="confidence-ring" [class]="getConfidenceClass(insight.confidence)">
              <svg viewBox="0 0 36 36">
                <path
                  class="ring-bg"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"/>
                <path
                  class="ring-fill"
                  [attr.stroke-dasharray]="insight.confidence + ', 100'"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"/>
              </svg>
              <span class="confidence-value">{{ insight.confidence }}%</span>
            </div>
          </div>

          <div class="prediction-content">
            <p class="prediction-text">{{ insight.prediction }}</p>
            <div class="prediction-timeframe">
              <span class="material-icons">schedule</span>
              <span>{{ insight.timeframe }}</span>
            </div>
          </div>

          <!-- Feature Importance -->
          <div class="feature-section">
            <div class="section-title">Contributing Factors</div>
            <div class="features-list">
              <div class="feature-item" *ngFor="let feature of insight.features.slice(0, 4)">
                <div class="feature-header">
                  <span class="feature-name">{{ feature.name }}</span>
                  <span class="feature-trend" [class]="feature.trend.toLowerCase()">
                    <span class="material-icons">
                      {{ feature.trend === 'INCREASING' ? 'trending_up' :
                         feature.trend === 'DECREASING' ? 'trending_down' :
                         feature.trend === 'VOLATILE' ? 'show_chart' : 'trending_flat' }}
                    </span>
                  </span>
                </div>
                <div class="feature-bar">
                  <div class="bar-fill" [style.width.%]="feature.importance * 100"></div>
                </div>
                <div class="feature-value">
                  <span>{{ feature.value | number:'1.1-1' }}</span>
                  <span class="normal-range">({{ feature.normalRange.min }} - {{ feature.normalRange.max }})</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Recommended Actions -->
          <div class="actions-section" *ngIf="insight.recommendedActions.length > 0">
            <div class="section-title">Recommended Actions</div>
            <ul class="action-list">
              <li *ngFor="let action of insight.recommendedActions.slice(0, 3)">
                <span class="material-icons">arrow_right</span>
                {{ action }}
              </li>
            </ul>
          </div>

          <div class="card-footer">
            <div class="model-info">
              <span class="material-icons">memory</span>
              <span>{{ insight.modelUsed }} v{{ insight.modelVersion }}</span>
            </div>
            <div class="insight-status" [class]="insight.status.toLowerCase()">
              {{ insight.status }}
            </div>
          </div>
        </div>

        <!-- No Predictions State -->
        <div class="empty-state" *ngIf="predictions.length === 0">
          <span class="material-icons">psychology</span>
          <p>No active predictions</p>
          <span class="hint">ML models are analyzing system data</span>
        </div>
      </div>

      <!-- Anomaly Detection Section -->
      <div class="anomaly-section" *ngIf="anomalies.length > 0">
        <div class="section-header">
          <span class="material-icons">warning</span>
          <h4>Detected Anomalies</h4>
          <span class="anomaly-count">{{ anomalies.length }}</span>
        </div>
        <div class="anomaly-list">
          <div
            *ngFor="let anomaly of anomalies"
            class="anomaly-item"
            [class]="anomaly.severity.toLowerCase()"
            (click)="anomalySelected.emit(anomaly)">
            <div class="anomaly-metric">
              <span class="metric-name">{{ anomaly.metric }}</span>
              <span class="metric-value" [class]="anomaly.severity.toLowerCase()">
                {{ anomaly.value | number:'1.2-2' }}
              </span>
            </div>
            <div class="anomaly-details">
              <div class="expected-range">
                Expected: {{ anomaly.expectedRange.min }} - {{ anomaly.expectedRange.max }}
              </div>
              <div class="deviation">
                Deviation Score: {{ anomaly.deviationScore | number:'1.1-1' }}
              </div>
            </div>
            <div class="anomaly-causes">
              <span class="cause-label">Possible causes:</span>
              <span class="cause-tag" *ngFor="let cause of anomaly.possibleCauses.slice(0, 2)">
                {{ cause }}
              </span>
            </div>
            <div class="anomaly-action" *ngIf="anomaly.autoAction">
              <span class="material-icons">auto_fix_high</span>
              <span>{{ anomaly.autoAction }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Prediction Summary -->
      <div class="prediction-summary">
        <div class="summary-item">
          <span class="summary-value high-confidence">{{ highConfidenceCount }}</span>
          <span class="summary-label">High Confidence</span>
        </div>
        <div class="summary-item">
          <span class="summary-value failure">{{ failurePredictions }}</span>
          <span class="summary-label">Failure Risks</span>
        </div>
        <div class="summary-item">
          <span class="summary-value maintenance">{{ maintenanceNeeded }}</span>
          <span class="summary-label">Maintenance Due</span>
        </div>
        <div class="summary-item">
          <span class="summary-value accuracy">{{ avgModelAccuracy | number:'1.0-0' }}%</span>
          <span class="summary-label">Model Accuracy</span>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .predictive-insights {
      background: white;
      border-radius: 12px;
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
      overflow: hidden;
      font-family: 'IBM Plex Sans', sans-serif;
    }

    .insights-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px 20px;
      background: linear-gradient(135deg, #7C3AED 0%, #A855F7 100%);
      color: white;
    }

    .header-title {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .header-title h3 {
      margin: 0;
      font-size: 16px;
      font-weight: 600;
    }

    .header-actions {
      display: flex;
      align-items: center;
      gap: 16px;
    }

    .model-status {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 12px;
    }

    .status-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
    }

    .status-dot.active {
      background: #10B981;
      animation: pulse 2s ease infinite;
    }

    @keyframes pulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.5; }
    }

    .refresh-btn {
      background: rgba(255, 255, 255, 0.2);
      border: none;
      width: 32px;
      height: 32px;
      border-radius: 8px;
      color: white;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s ease;
    }

    .refresh-btn:hover {
      background: rgba(255, 255, 255, 0.3);
    }

    .insights-grid {
      padding: 20px;
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
      gap: 16px;
    }

    .insight-card {
      background: #FAFAFA;
      border-radius: 10px;
      padding: 16px;
      border: 1px solid #E5E7EB;
      transition: all 0.2s ease;
    }

    .insight-card:hover {
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
      transform: translateY(-2px);
    }

    .insight-card.failure_prediction {
      border-left: 4px solid #EF4444;
    }

    .insight-card.performance_degradation {
      border-left: 4px solid #F59E0B;
    }

    .insight-card.maintenance_needed {
      border-left: 4px solid #3B82F6;
    }

    .insight-card.security_anomaly {
      border-left: 4px solid #DC2626;
    }

    .insight-card.compliance_risk {
      border-left: 4px solid #8B5CF6;
    }

    .insight-card.capacity_exhaustion {
      border-left: 4px solid #EC4899;
    }

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 14px;
    }

    .prediction-type {
      display: flex;
      gap: 10px;
      align-items: center;
    }

    .type-icon {
      width: 40px;
      height: 40px;
      border-radius: 10px;
      background: #7C3AED;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
    }

    .type-info {
      display: flex;
      flex-direction: column;
    }

    .type-name {
      font-size: 13px;
      font-weight: 600;
      color: #1F2937;
    }

    .target-entity {
      font-size: 11px;
      color: #6B7280;
    }

    .confidence-ring {
      width: 50px;
      height: 50px;
      position: relative;
    }

    .confidence-ring svg {
      width: 100%;
      height: 100%;
      transform: rotate(-90deg);
    }

    .ring-bg {
      fill: none;
      stroke: #E5E7EB;
      stroke-width: 3;
    }

    .ring-fill {
      fill: none;
      stroke-width: 3;
      stroke-linecap: round;
      transition: stroke-dasharray 0.5s ease;
    }

    .confidence-ring.high .ring-fill { stroke: #10B981; }
    .confidence-ring.medium .ring-fill { stroke: #F59E0B; }
    .confidence-ring.low .ring-fill { stroke: #EF4444; }

    .confidence-value {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      font-size: 11px;
      font-weight: 700;
      color: #374151;
    }

    .prediction-content {
      margin-bottom: 14px;
    }

    .prediction-text {
      font-size: 13px;
      color: #374151;
      line-height: 1.5;
      margin: 0 0 8px;
    }

    .prediction-timeframe {
      display: flex;
      align-items: center;
      gap: 4px;
      font-size: 11px;
      color: #6B7280;
    }

    .prediction-timeframe .material-icons {
      font-size: 14px;
    }

    .feature-section, .actions-section {
      margin-bottom: 14px;
    }

    .section-title {
      font-size: 11px;
      font-weight: 600;
      color: #6B7280;
      text-transform: uppercase;
      margin-bottom: 10px;
    }

    .features-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .feature-item {
      background: white;
      padding: 10px;
      border-radius: 6px;
      border: 1px solid #E5E7EB;
    }

    .feature-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 6px;
    }

    .feature-name {
      font-size: 12px;
      font-weight: 500;
      color: #374151;
    }

    .feature-trend {
      display: flex;
      align-items: center;
    }

    .feature-trend .material-icons {
      font-size: 16px;
    }

    .feature-trend.increasing { color: #EF4444; }
    .feature-trend.decreasing { color: #10B981; }
    .feature-trend.stable { color: #6B7280; }
    .feature-trend.volatile { color: #F59E0B; }

    .feature-bar {
      height: 4px;
      background: #E5E7EB;
      border-radius: 2px;
      margin-bottom: 6px;
      overflow: hidden;
    }

    .bar-fill {
      height: 100%;
      background: linear-gradient(90deg, #7C3AED 0%, #A855F7 100%);
      border-radius: 2px;
      transition: width 0.5s ease;
    }

    .feature-value {
      display: flex;
      justify-content: space-between;
      font-size: 11px;
    }

    .feature-value span:first-child {
      font-weight: 600;
      color: #374151;
    }

    .normal-range {
      color: #9CA3AF;
    }

    .action-list {
      list-style: none;
      padding: 0;
      margin: 0;
    }

    .action-list li {
      display: flex;
      align-items: flex-start;
      gap: 4px;
      font-size: 12px;
      color: #4B5563;
      margin-bottom: 6px;
    }

    .action-list .material-icons {
      font-size: 16px;
      color: #7C3AED;
    }

    .card-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-top: 12px;
      border-top: 1px solid #E5E7EB;
    }

    .model-info {
      display: flex;
      align-items: center;
      gap: 4px;
      font-size: 10px;
      color: #9CA3AF;
    }

    .model-info .material-icons {
      font-size: 14px;
    }

    .insight-status {
      font-size: 10px;
      padding: 3px 8px;
      border-radius: 4px;
      font-weight: 500;
      text-transform: uppercase;
    }

    .insight-status.active { background: #D1FAE5; color: #047857; }
    .insight-status.expired { background: #E5E7EB; color: #6B7280; }
    .insight-status.validated { background: #DBEAFE; color: #1E40AF; }
    .insight-status.invalidated { background: #FEE2E2; color: #991B1B; }

    /* Anomaly Section */
    .anomaly-section {
      padding: 16px 20px;
      background: #FEF2F2;
      border-top: 1px solid #FECACA;
    }

    .section-header {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 12px;
    }

    .section-header .material-icons {
      color: #DC2626;
    }

    .section-header h4 {
      margin: 0;
      font-size: 14px;
      font-weight: 600;
      color: #991B1B;
    }

    .anomaly-count {
      background: #DC2626;
      color: white;
      font-size: 11px;
      padding: 2px 8px;
      border-radius: 10px;
    }

    .anomaly-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .anomaly-item {
      background: white;
      border-radius: 8px;
      padding: 12px;
      border: 1px solid #FECACA;
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .anomaly-item:hover {
      border-color: #DC2626;
      box-shadow: 0 2px 8px rgba(220, 38, 38, 0.15);
    }

    .anomaly-item.critical { border-left: 3px solid #DC2626; }
    .anomaly-item.high { border-left: 3px solid #F59E0B; }
    .anomaly-item.medium { border-left: 3px solid #3B82F6; }
    .anomaly-item.low { border-left: 3px solid #6B7280; }

    .anomaly-metric {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;
    }

    .metric-name {
      font-size: 13px;
      font-weight: 600;
      color: #1F2937;
    }

    .metric-value {
      font-size: 16px;
      font-weight: 700;
    }

    .metric-value.critical { color: #DC2626; }
    .metric-value.high { color: #F59E0B; }
    .metric-value.medium { color: #3B82F6; }
    .metric-value.low { color: #6B7280; }

    .anomaly-details {
      display: flex;
      gap: 16px;
      font-size: 11px;
      color: #6B7280;
      margin-bottom: 8px;
    }

    .anomaly-causes {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
      margin-bottom: 8px;
    }

    .cause-label {
      font-size: 10px;
      color: #9CA3AF;
    }

    .cause-tag {
      font-size: 10px;
      background: #FEE2E2;
      color: #991B1B;
      padding: 2px 6px;
      border-radius: 4px;
    }

    .anomaly-action {
      display: flex;
      align-items: center;
      gap: 4px;
      font-size: 11px;
      color: #059669;
      background: #D1FAE5;
      padding: 6px 10px;
      border-radius: 4px;
    }

    .anomaly-action .material-icons {
      font-size: 14px;
    }

    /* Summary */
    .prediction-summary {
      display: flex;
      padding: 16px 20px;
      background: #F9FAFB;
      border-top: 1px solid #E5E7EB;
      gap: 32px;
    }

    .summary-item {
      display: flex;
      flex-direction: column;
      align-items: center;
    }

    .summary-value {
      font-size: 24px;
      font-weight: 700;
    }

    .summary-value.high-confidence { color: #10B981; }
    .summary-value.failure { color: #EF4444; }
    .summary-value.maintenance { color: #3B82F6; }
    .summary-value.accuracy { color: #7C3AED; }

    .summary-label {
      font-size: 11px;
      color: #6B7280;
    }

    /* Empty State */
    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 40px;
      color: #9CA3AF;
      grid-column: 1 / -1;
    }

    .empty-state .material-icons {
      font-size: 48px;
      margin-bottom: 12px;
    }

    .empty-state p {
      font-size: 14px;
      font-weight: 500;
      margin: 0 0 4px;
    }

    .empty-state .hint {
      font-size: 12px;
    }
  `],
  animations: [
    trigger('staggerAnimation', [
      transition('* => *', [
        query(':enter', [
          style({ opacity: 0, transform: 'translateY(20px)' }),
          stagger(100, [
            animate('300ms ease-out', style({ opacity: 1, transform: 'translateY(0)' }))
          ])
        ], { optional: true })
      ])
    ])
  ]
})
export class PredictiveInsightsComponentR1 {
  @Input() predictions: PredictiveInsight[] = [];
  @Input() anomalies: AnomalyDetection[] = [];
  @Output() refresh = new EventEmitter<void>();
  @Output() anomalySelected = new EventEmitter<AnomalyDetection>();
  @Output() insightActioned = new EventEmitter<PredictiveInsight>();

  private iconMap: Record<string, string> = {
    'FAILURE_PREDICTION': 'error_outline',
    'PERFORMANCE_DEGRADATION': 'speed',
    'CAPACITY_EXHAUSTION': 'storage',
    'SECURITY_ANOMALY': 'security',
    'COMPLIANCE_RISK': 'gavel',
    'MAINTENANCE_NEEDED': 'build',
    'COST_OVERRUN': 'attach_money',
    'QUALITY_DRIFT': 'trending_down'
  };

  get highConfidenceCount(): number {
    return this.predictions.filter(p => p.confidence >= 80).length;
  }

  get failurePredictions(): number {
    return this.predictions.filter(p =>
      p.type === 'FAILURE_PREDICTION' || p.type === 'SECURITY_ANOMALY'
    ).length;
  }

  get maintenanceNeeded(): number {
    return this.predictions.filter(p => p.type === 'MAINTENANCE_NEEDED').length;
  }

  get avgModelAccuracy(): number {
    if (this.predictions.length === 0) return 0;
    return this.predictions.reduce((sum, p) => sum + p.confidence, 0) / this.predictions.length;
  }

  getPredictionIcon(type: string): string {
    return this.iconMap[type] || 'analytics';
  }

  formatPredictionType(type: string): string {
    return type.split('_').map(w => w.charAt(0) + w.slice(1).toLowerCase()).join(' ');
  }

  getConfidenceClass(confidence: number): string {
    if (confidence >= 80) return 'high';
    if (confidence >= 60) return 'medium';
    return 'low';
  }
}
