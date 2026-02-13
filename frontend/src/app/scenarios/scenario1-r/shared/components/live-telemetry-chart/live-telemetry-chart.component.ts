import { Component, ChangeDetectionStrategy, Input, OnInit, OnDestroy, OnChanges, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  Chart,
  ChartConfiguration,
  LinearScale,
  CategoryScale,
  LineController,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend
} from 'chart.js';

// Register Chart.js components
Chart.register(
  LinearScale,
  CategoryScale,
  LineController,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend
);

@Component({
  selector: 'app-live-telemetry-chart-r1',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="telemetry-chart-container">
      <div class="chart-header">
        <div class="chart-title">
          <span class="material-icons">{{icon}}</span>
          <h4>{{title}}</h4>
        </div>
        <div class="chart-status" [class.status-normal]="status === 'normal'" [class.status-warning]="status === 'warning'" [class.status-critical]="status === 'critical'">
          <span class="status-dot"></span>
          <span class="status-text">{{statusText}}</span>
        </div>
      </div>
      <div class="chart-body">
        <canvas #chartCanvas></canvas>
      </div>
      <div class="chart-footer">
        <div class="metric-stat">
          <span class="stat-label">Current</span>
          <span class="stat-value" [class.critical]="currentValue > threshold">{{currentValue}}{{unit}}</span>
        </div>
        <div class="metric-stat">
          <span class="stat-label">Baseline</span>
          <span class="stat-value">{{baseline}}{{unit}}</span>
        </div>
        <div class="metric-stat">
          <span class="stat-label">Threshold</span>
          <span class="stat-value">{{threshold}}{{unit}}</span>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .telemetry-chart-container {
      background: white;
      border-radius: 12px;
      border: 1px solid rgba(226, 232, 240, 0.8);
      overflow: hidden;
      height: 100%;
      display: flex;
      flex-direction: column;
    }

    .chart-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px;
      border-bottom: 1px solid rgba(226, 232, 240, 0.5);
      background: linear-gradient(135deg, rgba(249, 250, 251, 0.9) 0%, rgba(255, 255, 255, 0.9) 100%);
    }

    .chart-title {
      display: flex;
      align-items: center;
      gap: 10px;

      .material-icons {
        font-size: 22px;
        color: #3b82f6;
      }

      h4 {
        font-size: 14px;
        font-weight: 600;
        color: #1e293b;
        margin: 0;
      }
    }

    .chart-status {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 6px 12px;
      border-radius: 8px;
      font-size: 11px;
      font-weight: 600;

      &.status-normal {
        background: rgba(16, 185, 129, 0.1);
        color: #059669;

        .status-dot {
          background: #10b981;
          animation: pulse 2s infinite;
        }
      }

      &.status-warning {
        background: rgba(245, 158, 11, 0.1);
        color: #d97706;

        .status-dot {
          background: #f59e0b;
          animation: pulse 2s infinite;
        }
      }

      &.status-critical {
        background: rgba(239, 68, 68, 0.1);
        color: #dc2626;

        .status-dot {
          background: #ef4444;
          animation: pulse 1s infinite;
        }
      }
    }

    .status-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
    }

    .chart-body {
      flex: 1;
      padding: 16px;
      position: relative;
      min-height: 200px;

      canvas {
        max-height: 100%;
      }
    }

    .chart-footer {
      display: flex;
      justify-content: space-around;
      padding: 12px 16px;
      border-top: 1px solid rgba(226, 232, 240, 0.5);
      background: rgba(248, 250, 252, 0.5);
    }

    .metric-stat {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;

      .stat-label {
        font-size: 10px;
        color: rgba(100, 116, 139, 0.7);
        text-transform: uppercase;
        letter-spacing: 0.5px;
        font-weight: 600;
      }

      .stat-value {
        font-size: 15px;
        font-weight: 700;
        color: #1e293b;

        &.critical {
          color: #dc2626;
        }
      }
    }

    @keyframes pulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.5; }
    }
  `]
})
export class LiveTelemetryChartComponentR1 implements OnInit, OnChanges, AfterViewInit, OnDestroy {
  @ViewChild('chartCanvas') chartCanvas!: ElementRef<HTMLCanvasElement>;
  @Input() title: string = 'Telemetry';
  @Input() icon: string = 'show_chart';
  @Input() metricName: string = '';
  @Input() unit: string = '%';
  @Input() baseline: number = 50;
  @Input() threshold: number = 85;
  @Input() initialValue: number = 50;
  @Input() data: number[] = []; // External data input
  @Input() labels: string[] = []; // External labels input
  @Input() color: string = '#3b82f6'; // Chart color

  chart?: Chart;
  dataPoints: number[] = [];
  chartLabels: string[] = [];
  currentValue: number = 50;
  status: 'normal' | 'warning' | 'critical' = 'normal';
  statusText: string = 'Normal';
  private updateInterval?: any;
  private maxDataPoints = 20;
  private useExternalData = false;

  ngOnInit(): void {
    // Check if external data is provided
    if (this.data && this.data.length > 0) {
      this.useExternalData = true;
      this.dataPoints = [...this.data];
      this.chartLabels = this.labels && this.labels.length > 0 ? [...this.labels] : this.data.map(() => '');
      this.currentValue = this.data[this.data.length - 1] || this.initialValue;
    } else {
      this.currentValue = this.initialValue;
      // Initialize with some data points
      for (let i = 0; i < this.maxDataPoints; i++) {
        this.dataPoints.push(this.baseline);
        this.chartLabels.push('');
      }
    }
    this.updateStatus();
  }

  ngOnChanges(): void {
    // Update chart data when external data changes
    if (this.useExternalData && this.data && this.data.length > 0) {
      this.dataPoints = [...this.data];
      this.chartLabels = this.labels && this.labels.length > 0 ? [...this.labels] : this.data.map(() => '');
      this.currentValue = this.data[this.data.length - 1] || this.currentValue;
      this.updateStatus();
      if (this.chart) {
        this.chart.data.labels = this.chartLabels;
        this.chart.data.datasets[0].data = this.dataPoints;
        this.chart.update('none');
      }
    }
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      this.initializeChart();
      // Only start real-time updates if not using external data
      if (!this.useExternalData) {
        this.startRealTimeUpdates();
      }
    }, 100);
  }

  ngOnDestroy(): void {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
    }
    if (this.chart) {
      this.chart.destroy();
    }
  }

  private initializeChart(): void {
    if (!this.chartCanvas) return;

    const ctx = this.chartCanvas.nativeElement.getContext('2d');
    if (!ctx) return;

    const config: ChartConfiguration = {
      type: 'line',
      data: {
        labels: this.chartLabels,
        datasets: [{
          label: this.metricName || this.title,
          data: this.dataPoints,
          borderColor: this.color,
          backgroundColor: this.hexToRgba(this.color, 0.1),
          borderWidth: 2,
          fill: true,
          tension: 0.4,
          pointRadius: 3,
          pointHoverRadius: 5,
          pointBackgroundColor: this.color,
          pointBorderColor: '#fff',
          pointBorderWidth: 2
        }, {
          label: 'Baseline',
          data: Array(this.maxDataPoints).fill(this.baseline),
          borderColor: '#10b981',
          borderWidth: 1,
          borderDash: [5, 5],
          fill: false,
          pointRadius: 0
        }, {
          label: 'Threshold',
          data: Array(this.maxDataPoints).fill(this.threshold),
          borderColor: '#ef4444',
          borderWidth: 1,
          borderDash: [5, 5],
          fill: false,
          pointRadius: 0
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false
          },
          tooltip: {
            mode: 'index',
            intersect: false
          }
        },
        scales: {
          y: {
            beginAtZero: false,
            min: 0,
            max: 100,
            ticks: {
              font: {
                family: 'IBM Plex Sans',
                size: 10
              },
              callback: (value) => value + this.unit
            },
            grid: {
              color: 'rgba(226, 232, 240, 0.3)'
            }
          },
          x: {
            display: false
          }
        },
        animation: {
          duration: 750
        }
      }
    };

    this.chart = new Chart(ctx, config);
  }

  private startRealTimeUpdates(): void {
    this.updateInterval = setInterval(() => {
      this.updateChartData();
    }, 2000); // Update every 2 seconds
  }

  private updateChartData(): void {
    if (!this.chart) return;

    // Simulate value changes (you would replace this with real data)
    const variation = (Math.random() - 0.5) * 10;
    this.currentValue = Math.max(0, Math.min(100, this.currentValue + variation));

    // Add new data point
    this.dataPoints.push(this.currentValue);
    this.chartLabels.push('');

    // Remove oldest data point if we exceed max
    if (this.dataPoints.length > this.maxDataPoints) {
      this.dataPoints.shift();
      this.chartLabels.shift();
    }

    // Update chart
    this.chart.data.labels = this.chartLabels;
    this.chart.data.datasets[0].data = this.dataPoints;
    this.chart.update('none'); // Update without animation for smooth real-time feel

    this.updateStatus();
  }

  private updateStatus(): void {
    if (this.currentValue > this.threshold) {
      this.status = 'critical';
      this.statusText = 'Critical';
      if (this.chart) {
        this.chart.data.datasets[0].borderColor = '#ef4444';
        this.chart.data.datasets[0].backgroundColor = 'rgba(239, 68, 68, 0.1)';
      }
    } else if (this.currentValue > this.baseline * 1.2) {
      this.status = 'warning';
      this.statusText = 'Warning';
      if (this.chart) {
        this.chart.data.datasets[0].borderColor = '#f59e0b';
        this.chart.data.datasets[0].backgroundColor = 'rgba(245, 158, 11, 0.1)';
      }
    } else {
      this.status = 'normal';
      this.statusText = 'Normal';
      if (this.chart) {
        this.chart.data.datasets[0].borderColor = '#3b82f6';
        this.chart.data.datasets[0].backgroundColor = 'rgba(59, 130, 246, 0.1)';
      }
    }
  }

  public setCurrentValue(value: number): void {
    this.currentValue = value;
    this.updateStatus();
  }

  private hexToRgba(hex: string, alpha: number): string {
    // Convert hex to RGB
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
}
