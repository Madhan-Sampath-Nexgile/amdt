import { Component, ChangeDetectionStrategy, Input, OnInit, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';

interface Node {
  id: string;
  name: string;
  type: 'PLC' | 'HMI' | 'SCADA' | 'ROBOT' | 'SCANNER';
  status: 'healthy' | 'warning' | 'critical';
  x: number;
  y: number;
}

interface Link {
  source: string;
  target: string;
  type: string;
}

@Component({
  selector: 'app-dependency-graph-r1',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="dependency-graph-container">
      <div class="graph-header">
        <div class="header-title">
          <span class="material-icons">device_hub</span>
          <h3>System Dependency Map</h3>
        </div>
        <div class="header-stats">
          <div class="stat-item">
            <span class="material-icons">account_tree</span>
            <span>{{internalNodes.length}} Devices</span>
          </div>
          <div class="stat-item">
            <span class="material-icons">link</span>
            <span>{{links.length}} Dependencies</span>
          </div>
        </div>
      </div>
      <div class="graph-canvas-wrapper">
        <canvas #graphCanvas></canvas>
        <div class="graph-legend">
          <div class="legend-item">
            <div class="legend-color healthy"></div>
            <span>Healthy</span>
          </div>
          <div class="legend-item">
            <div class="legend-color warning"></div>
            <span>Warning</span>
          </div>
          <div class="legend-item">
            <div class="legend-color critical"></div>
            <span>Critical</span>
          </div>
        </div>
      </div>
      <div class="graph-info" *ngIf="selectedNode">
        <h4>{{selectedNode.name}}</h4>
        <p class="node-type">Type: {{selectedNode.type}}</p>
        <p class="node-status" [class]="'status-' + selectedNode.status">
          Status: {{selectedNode.status | titlecase}}
        </p>
      </div>
    </div>
  `,
  styles: [`
    .dependency-graph-container {
      background: white;
      border-radius: 16px;
      border: 1px solid rgba(226, 232, 240, 0.8);
      overflow: hidden;
      height: 100%;
      display: flex;
      flex-direction: column;
    }

    .graph-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 20px 24px;
      border-bottom: 1px solid rgba(226, 232, 240, 0.5);
      background: linear-gradient(135deg, rgba(249, 250, 251, 0.9) 0%, rgba(255, 255, 255, 0.9) 100%);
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

    .header-stats {
      display: flex;
      gap: 20px;
    }

    .stat-item {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 12px;
      color: rgba(100, 116, 139, 0.8);

      .material-icons {
        font-size: 18px;
        color: #3b82f6;
      }
    }

    .graph-canvas-wrapper {
      flex: 1;
      position: relative;
      padding: 24px;
      min-height: 400px;

      canvas {
        width: 100%;
        height: 100%;
      }
    }

    .graph-legend {
      position: absolute;
      top: 24px;
      right: 24px;
      background: white;
      border: 1px solid rgba(226, 232, 240, 0.8);
      border-radius: 8px;
      padding: 12px;
      display: flex;
      flex-direction: column;
      gap: 8px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    }

    .legend-item {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 11px;
      color: #1e293b;
    }

    .legend-color {
      width: 16px;
      height: 16px;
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

    .graph-info {
      padding: 16px 24px;
      border-top: 1px solid rgba(226, 232, 240, 0.5);
      background: rgba(248, 250, 252, 0.5);

      h4 {
        font-size: 14px;
        font-weight: 600;
        color: #1e293b;
        margin: 0 0 8px 0;
      }

      p {
        font-size: 12px;
        color: rgba(100, 116, 139, 0.8);
        margin: 4px 0;

        &.node-status {
          font-weight: 600;

          &.status-healthy {
            color: #059669;
          }

          &.status-warning {
            color: #d97706;
          }

          &.status-critical {
            color: #dc2626;
          }
        }
      }
    }
  `]
})
export class DependencyGraphComponentR1 implements OnInit, AfterViewInit {
  @ViewChild('graphCanvas') graphCanvas!: ElementRef<HTMLCanvasElement>;
  @Input() centerDeviceId: string = '';
  @Input() title: string = '';
  @Input() nodes: any[] = []; // External nodes input
  @Input() edges: any[] = []; // External edges input (alias for links)

  internalNodes: Node[] = [];
  links: Link[] = [];
  selectedNode?: Node;
  private ctx?: CanvasRenderingContext2D;
  private animationFrame?: number;
  private useExternalData = false;

  ngOnInit(): void {
    // Check if external nodes/edges are provided
    if (this.nodes && this.nodes.length > 0) {
      this.useExternalData = true;
      this.buildFromExternalData();
    } else {
      this.generateGraphData();
    }
  }

  private buildFromExternalData(): void {
    // Convert external nodes to internal format
    this.internalNodes = this.nodes.map((node, index) => ({
      id: node.id,
      name: node.label || node.name || node.id,
      type: this.mapNodeType(node.type),
      status: this.mapNodeStatus(node.status),
      x: 100 + (index % 5) * 120,
      y: 100 + Math.floor(index / 5) * 120
    }));

    // Convert external edges to internal links
    this.links = this.edges.map(edge => ({
      source: edge.from || edge.source,
      target: edge.to || edge.target,
      type: edge.type || 'Dependency'
    }));

    // Position nodes in a circular layout
    this.positionNodesCircular();
  }

  private mapNodeType(type: string): 'PLC' | 'HMI' | 'SCADA' | 'ROBOT' | 'SCANNER' {
    const typeMap: { [key: string]: 'PLC' | 'HMI' | 'SCADA' | 'ROBOT' | 'SCANNER' } = {
      'plc': 'PLC',
      'hmi': 'HMI',
      'scada': 'SCADA',
      'robot': 'ROBOT',
      'scanner': 'SCANNER',
      'device': 'PLC'
    };
    return typeMap[type?.toLowerCase()] || 'PLC';
  }

  private mapNodeStatus(status: string): 'healthy' | 'warning' | 'critical' {
    const statusMap: { [key: string]: 'healthy' | 'warning' | 'critical' } = {
      'healthy': 'healthy',
      'warning': 'warning',
      'critical': 'critical'
    };
    return statusMap[status?.toLowerCase()] || 'healthy';
  }

  private positionNodesCircular(): void {
    const centerX = 300;
    const centerY = 200;
    const radius = 150;
    const angleStep = (2 * Math.PI) / this.internalNodes.length;

    this.internalNodes.forEach((node, index) => {
      const angle = index * angleStep;
      node.x = centerX + radius * Math.cos(angle);
      node.y = centerY + radius * Math.sin(angle);
    });
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      this.initializeCanvas();
      this.drawGraph();
    }, 100);
  }

  private generateGraphData(): void {
    // Center node (the critical device)
    this.internalNodes.push({
      id: 'PLC-LINE-03',
      name: 'Assembly Line Controller',
      type: 'PLC',
      status: 'critical',
      x: 300,
      y: 200
    });

    // Downstream nodes
    const downstreamNodes = [
      { id: 'SCADA-MAIN', name: 'Main SCADA', type: 'SCADA' as const, x: 150, y: 100 },
      { id: 'HMI-OP-03', name: 'Operator Panel', type: 'HMI' as const, x: 450, y: 100 },
      { id: 'ROBOT-01', name: 'Assembly Robot', type: 'ROBOT' as const, x: 150, y: 300 },
      { id: 'QC-SCANNER-02', name: 'QC Scanner', type: 'SCANNER' as const, x: 450, y: 300 }
    ];

    downstreamNodes.forEach(node => {
      this.internalNodes.push({
        ...node,
        status: 'warning'
      });

      this.links.push({
        source: 'PLC-LINE-03',
        target: node.id,
        type: 'Control Signal'
      });
    });
  }

  private initializeCanvas(): void {
    if (!this.graphCanvas) return;

    const canvas = this.graphCanvas.nativeElement;
    const parent = canvas.parentElement;
    if (parent) {
      canvas.width = parent.clientWidth - 48;
      canvas.height = parent.clientHeight - 48;
    }

    const ctx = canvas.getContext('2d');
    if (ctx) {
      this.ctx = ctx;
    }
  }

  private drawGraph(): void {
    if (!this.ctx) return;

    const canvas = this.graphCanvas.nativeElement;
    this.ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw links
    this.drawLinks();

    // Draw nodes
    this.drawNodes();

    // Draw animated particles along links
    this.drawParticles();
  }

  private drawLinks(): void {
    if (!this.ctx) return;

    this.links.forEach(link => {
      const source = this.internalNodes.find(n => n.id === link.source);
      const target = this.internalNodes.find(n => n.id === link.target);

      if (source && target) {
        this.ctx!.beginPath();
        this.ctx!.moveTo(source.x, source.y);
        this.ctx!.lineTo(target.x, target.y);
        this.ctx!.strokeStyle = 'rgba(59, 130, 246, 0.3)';
        this.ctx!.lineWidth = 2;
        this.ctx!.stroke();

        // Draw arrow
        this.drawArrow(source.x, source.y, target.x, target.y);
      }
    });
  }

  private drawArrow(fromX: number, fromY: number, toX: number, toY: number): void {
    if (!this.ctx) return;

    const headlen = 10;
    const dx = toX - fromX;
    const dy = toY - fromY;
    const angle = Math.atan2(dy, dx);

    this.ctx.beginPath();
    this.ctx.moveTo(toX, toY);
    this.ctx.lineTo(toX - headlen * Math.cos(angle - Math.PI / 6), toY - headlen * Math.sin(angle - Math.PI / 6));
    this.ctx.lineTo(toX - headlen * Math.cos(angle + Math.PI / 6), toY - headlen * Math.sin(angle + Math.PI / 6));
    this.ctx.closePath();
    this.ctx.fillStyle = 'rgba(59, 130, 246, 0.5)';
    this.ctx.fill();
  }

  private drawNodes(): void {
    if (!this.ctx) return;

    this.internalNodes.forEach(node => {
      // Draw node circle
      this.ctx!.beginPath();
      this.ctx!.arc(node.x, node.y, 30, 0, 2 * Math.PI);

      // Set color based on status
      if (node.status === 'critical') {
        const gradient = this.ctx!.createLinearGradient(node.x - 30, node.y - 30, node.x + 30, node.y + 30);
        gradient.addColorStop(0, '#ef4444');
        gradient.addColorStop(1, '#dc2626');
        this.ctx!.fillStyle = gradient;
      } else if (node.status === 'warning') {
        const gradient = this.ctx!.createLinearGradient(node.x - 30, node.y - 30, node.x + 30, node.y + 30);
        gradient.addColorStop(0, '#f59e0b');
        gradient.addColorStop(1, '#d97706');
        this.ctx!.fillStyle = gradient;
      } else {
        const gradient = this.ctx!.createLinearGradient(node.x - 30, node.y - 30, node.x + 30, node.y + 30);
        gradient.addColorStop(0, '#10b981');
        gradient.addColorStop(1, '#059669');
        this.ctx!.fillStyle = gradient;
      }

      this.ctx!.fill();
      this.ctx!.strokeStyle = 'white';
      this.ctx!.lineWidth = 3;
      this.ctx!.stroke();

      // Draw node label
      this.ctx!.fillStyle = 'white';
      this.ctx!.font = 'bold 10px IBM Plex Sans';
      this.ctx!.textAlign = 'center';
      this.ctx!.textBaseline = 'middle';
      this.ctx!.fillText(node.type, node.x, node.y);

      // Draw node name below
      this.ctx!.fillStyle = '#1e293b';
      this.ctx!.font = '11px IBM Plex Sans';
      this.ctx!.fillText(node.name, node.x, node.y + 45);
    });
  }

  private drawParticles(): void {
    // Animated particles would be drawn here in a requestAnimationFrame loop
    // For simplicity, we'll skip the animation implementation
  }
}
