import { Component, ChangeDetectionStrategy, Input, OnInit, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';

interface HeatmapCell {
  id: string;
  name: string;
  value: number; // Health score 0-100
  status: 'healthy' | 'warning' | 'critical' | 'offline';
  x: number;
  y: number;
}

@Component({
  selector: 'app-device-heatmap-r1',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="device-heatmap">
      <div class="heatmap-header">
        <div class="header-title">
          <span class="material-icons">grid_view</span>
          <h3>Device Health Heatmap</h3>
        </div>
        <div class="heatmap-legend">
          <div class="legend-item">
            <div class="legend-box healthy"></div>
            <span>Healthy (85-100)</span>
          </div>
          <div class="legend-item">
            <div class="legend-box warning"></div>
            <span>Warning (70-84)</span>
          </div>
          <div class="legend-item">
            <div class="legend-box critical"></div>
            <span>Critical (0-69)</span>
          </div>
        </div>
      </div>
      <div class="heatmap-grid" #heatmapGrid>
        <div
          *ngFor="let cell of cells"
          class="heatmap-cell"
          [class.cell-healthy]="cell.status === 'healthy'"
          [class.cell-warning]="cell.status === 'warning'"
          [class.cell-critical]="cell.status === 'critical'"
          [class.cell-offline]="cell.status === 'offline'"
          [title]="cell.name + ': ' + cell.value + '%'"
          (mouseenter)="onCellHover(cell)"
        >
          <div class="cell-value">{{cell.value}}</div>
        </div>
      </div>
      <div class="heatmap-tooltip" *ngIf="hoveredCell" [style.left.px]="tooltipX" [style.top.px]="tooltipY">
        <h4>{{hoveredCell.name}}</h4>
        <p><strong>Health Score:</strong> {{hoveredCell.value}}%</p>
        <p><strong>Status:</strong> {{hoveredCell.status | titlecase}}</p>
      </div>
    </div>
  `,
  styles: [`
    .device-heatmap {
      background: white;
      border-radius: 16px;
      padding: 24px;
      border: 1px solid rgba(226, 232, 240, 0.8);
      position: relative;
    }

    .heatmap-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24px;
      padding-bottom: 16px;
      border-bottom: 1px solid rgba(226, 232, 240, 0.5);
    }

    .header-title {
      display: flex;
      align-items: center;
      gap: 12px;

      .material-icons {
        font-size: 26px;
        color: #3b82f6;
      }

      h3 {
        font-size: 16px;
        font-weight: 600;
        color: #1e293b;
        margin: 0;
      }
    }

    .heatmap-legend {
      display: flex;
      gap: 20px;
    }

    .legend-item {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 11px;
      color: rgba(100, 116, 139, 0.8);
    }

    .legend-box {
      width: 20px;
      height: 20px;
      border-radius: 4px;

      &.healthy {
        background: linear-gradient(135deg, #10b981 0%, #059669 100%);
      }

      &.warning {
        background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
      }

      &.critical {
        background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
      }
    }

    .heatmap-grid {
      display: grid;
      grid-template-columns: repeat(20, 1fr);
      gap: 4px;
      padding: 8px;

      @media (max-width: 100%) {
        grid-template-columns: repeat(15, 1fr);
      }

      @media (max-width: 768px) {
        grid-template-columns: repeat(10, 1fr);
      }
    }

    .heatmap-cell {
      aspect-ratio: 1;
      border-radius: 4px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: all 0.2s ease;
      position: relative;

      &:hover {
        transform: scale(1.2);
        z-index: 10;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
      }

      &.cell-healthy {
        background: linear-gradient(135deg, #10b981 0%, #059669 100%);
      }

      &.cell-warning {
        background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
      }

      &.cell-critical {
        background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
        animation: pulse 2s infinite;
      }

      &.cell-offline {
        background: rgba(100, 116, 139, 0.2);
      }
    }

    .cell-value {
      font-size: 8px;
      font-weight: 700;
      color: white;
      text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);

      @media (max-width: 768px) {
        font-size: 6px;
      }
    }

    .heatmap-tooltip {
      position: fixed;
      background: white;
      border: 1px solid rgba(226, 232, 240, 0.8);
      border-radius: 8px;
      padding: 12px;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
      z-index: 1000;
      pointer-events: none;

      h4 {
        font-size: 13px;
        font-weight: 600;
        color: #1e293b;
        margin: 0 0 8px 0;
      }

      p {
        font-size: 11px;
        color: rgba(100, 116, 139, 0.8);
        margin: 4px 0;

        strong {
          color: #1e293b;
        }
      }
    }

    @keyframes pulse {
      0%, 100% {
        opacity: 1;
      }
      50% {
        opacity: 0.7;
      }
    }
  `]
})
export class DeviceHeatmapComponentR1 implements OnInit, AfterViewInit {
  @ViewChild('heatmapGrid') heatmapGrid!: ElementRef;
  @Input() deviceCount: number = 100;

  cells: HeatmapCell[] = [];
  hoveredCell?: HeatmapCell;
  tooltipX: number = 0;
  tooltipY: number = 0;

  ngOnInit(): void {
    this.generateHeatmapData();
  }

  ngAfterViewInit(): void {}

  private generateHeatmapData(): void {
    const deviceTypes = ['PLC', 'HMI', 'SCADA', 'ROBOT', 'SCANNER'];

    for (let i = 0; i < this.deviceCount; i++) {
      const healthScore = this.generateHealthScore(i);
      const status = this.getStatusFromScore(healthScore);

      this.cells.push({
        id: `DEVICE-${i + 1}`,
        name: `${deviceTypes[i % deviceTypes.length]}-${String(i + 1).padStart(3, '0')}`,
        value: healthScore,
        status,
        x: i % 20,
        y: Math.floor(i / 20)
      });
    }
  }

  private generateHealthScore(index: number): number {
    // Make first device critical for demo
    if (index === 0) return 23;

    // Generate realistic distribution
    const random = Math.random();
    if (random > 0.95) return Math.floor(Math.random() * 15) + 60; // 5% warning
    if (random > 0.98) return Math.floor(Math.random() * 30) + 40; // 3% critical
    return Math.floor(Math.random() * 15) + 85; // 92% healthy
  }

  private getStatusFromScore(score: number): 'healthy' | 'warning' | 'critical' | 'offline' {
    if (score >= 85) return 'healthy';
    if (score >= 70) return 'warning';
    if (score > 0) return 'critical';
    return 'offline';
  }

  onCellHover(cell: HeatmapCell): void {
    this.hoveredCell = cell;

    // Position tooltip near cursor
    setTimeout(() => {
      const gridElement = this.heatmapGrid?.nativeElement;
      if (gridElement) {
        const rect = gridElement.getBoundingClientRect();
        this.tooltipX = rect.left + (cell.x * (rect.width / 20)) + 20;
        this.tooltipY = rect.top + (cell.y * 30) - 40;
      }
    }, 0);
  }
}
