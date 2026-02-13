import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy, ChangeDetectorRef, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { trigger, transition, style, animate } from '@angular/animations';
import {
  DigitalTwin,
  TwinState,
  TwinRelationship,
  VirtualSensor,
  EdgeNode
} from '../../../models/agentic-system.models';

@Component({
  selector: 'app-digital-twin-viewer-r1',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="digital-twin-viewer">
      <!-- Header -->
      <div class="viewer-header">
        <div class="header-left">
          <span class="material-icons">view_in_ar</span>
          <div class="header-text">
            <h3>Digital Twin Monitor</h3>
            <span class="twin-count">{{ displayTwins.length }} Active Twins</span>
          </div>
        </div>
        <div class="header-actions">
          <button class="view-btn" [class.active]="viewMode === 'grid'" (click)="viewMode = 'grid'">
            <span class="material-icons">grid_view</span>
          </button>
          <button class="view-btn" [class.active]="viewMode === '3d'" (click)="viewMode = '3d'">
            <span class="material-icons">3d_rotation</span>
          </button>
        </div>
      </div>

      <!-- Sync Status Bar -->
      <div class="sync-status-bar">
        <div class="sync-item" *ngFor="let twin of displayTwins">
          <span class="twin-name">{{ twin.name }}</span>
          <span class="sync-badge synced">
            {{ twin.status }}
          </span>
        </div>
        <div class="sync-summary">
          <span class="material-icons">sync</span>
          Last sync: 05:30:00
        </div>
      </div>

      <!-- Grid View -->
      <div class="twins-grid" *ngIf="viewMode === 'grid'" [@fadeIn]>
        <div
          *ngFor="let twin of displayTwins"
          class="twin-card synced">
          <!-- Twin Header -->
          <div class="twin-header">
            <div class="twin-icon" [class]="twin.type.toLowerCase()">
              <span class="material-icons">{{ getTwinIcon(twin.type) }}</span>
            </div>
            <div class="twin-info">
              <span class="twin-name">{{ twin.name }}</span>
              <span class="twin-type">{{ formatTwinType(twin.type) }}</span>
            </div>
            <div class="health-badge" [style.background]="getHealthColor(twin.currentState.healthScore)">
              {{ twin.currentState.healthScore }}%
            </div>
          </div>

          <!-- Status Badge -->
          <div class="twin-status-row">
            <span class="status-badge synced">
              <span class="material-icons">check_circle</span>
              {{ twin.status }}
            </span>
            <span class="sync-time">Last sync: 05:30:00</span>
          </div>

          <!-- Metrics Grid -->
          <div class="twin-metrics-grid">
            <div class="metric-item" *ngFor="let metric of getTopMetrics(twin)">
              <span class="metric-value">{{ metric.value | number:'1.0-1' }}</span>
              <span class="metric-label">{{ metric.name }}</span>
            </div>
          </div>

          <!-- Virtual Sensors -->
          <div class="twin-sensors">
            <div class="sensors-header">
              <span class="material-icons">sensors</span>
              <span>{{ twin.virtualSensors.length }} Virtual Sensors</span>
            </div>
            <div class="sensors-list">
              <div class="sensor-item" *ngFor="let sensor of twin.virtualSensors">
                <span class="sensor-name">{{ sensor.name }}</span>
                <span class="sensor-value">{{ sensor.currentValue | number:'1.1-1' }} {{ sensor.unit }}</span>
              </div>
            </div>
          </div>

          <!-- Connection Info -->
          <div class="twin-connection" *ngIf="twin.currentState.relationships.length > 0">
            <span class="connection-label">Connected to:</span>
            <span class="connection-target">{{ getConnectionTarget(twin) }}</span>
          </div>
        </div>
      </div>

      <!-- Topology View -->
      <div class="topology-view" *ngIf="viewMode === 'topology'" [@fadeIn]>
        <svg class="topology-svg" [attr.viewBox]="'0 0 ' + topologyWidth + ' ' + topologyHeight">
          <!-- Connections -->
          <g class="topology-connections">
            <path
              *ngFor="let conn of topologyConnections"
              [attr.d]="conn.path"
              fill="none"
              [attr.stroke]="conn.color"
              stroke-width="2"
              class="connection-path"
              [class.active]="conn.active"/>
          </g>
          <!-- Nodes -->
          <g class="topology-nodes">
            <g
              *ngFor="let node of topologyNodes"
              class="topology-node"
              [attr.transform]="'translate(' + node.x + ',' + node.y + ')'"
              (click)="selectTwinById(node.id)">
              <rect
                x="-50" y="-25"
                width="100" height="50"
                rx="8"
                [attr.fill]="node.fill"
                [attr.stroke]="node.stroke"
                stroke-width="2"
                class="node-rect"
                [class.selected]="selectedTwin?.id === node.id"/>
              <text
                dy="0"
                text-anchor="middle"
                class="node-name">
                {{ node.name }}
              </text>
              <text
                dy="14"
                text-anchor="middle"
                class="node-status">
                {{ node.status }}
              </text>
              <!-- Health Badge -->
              <circle
                cx="45" cy="-20"
                r="12"
                [attr.fill]="getHealthColor(node.health)"
                class="health-badge"/>
              <text
                x="45" y="-16"
                text-anchor="middle"
                class="health-text">
                {{ node.health }}
              </text>
            </g>
          </g>
        </svg>
      </div>

      <!-- 3D View Placeholder -->
      <div class="view-3d" *ngIf="viewMode === '3d'" [@fadeIn]>
        <div class="view-3d-content">
          <span class="material-icons">view_in_ar</span>
          <h4>3D Visualization</h4>
          <p>Interactive 3D model of the production environment</p>
          <div class="mock-3d-scene">
            <div class="scene-layer" *ngFor="let layer of [1,2,3]" [style.z-index]="layer">
              <div class="scene-object" *ngFor="let obj of displayTwins">
                <span class="object-indicator synced"></span>
                <span class="object-label">{{ obj.name }}</span>
              </div>
            </div>
          </div>
          <div class="scene-controls">
            <button class="control-btn"><span class="material-icons">rotate_left</span></button>
            <button class="control-btn"><span class="material-icons">zoom_in</span></button>
            <button class="control-btn"><span class="material-icons">zoom_out</span></button>
            <button class="control-btn"><span class="material-icons">rotate_right</span></button>
          </div>
        </div>
      </div>

      <!-- Edge Nodes Status -->
      <div class="edge-nodes-section" *ngIf="edgeNodes.length > 0">
        <div class="section-header">
          <span class="material-icons">dns</span>
          <h4>Edge Computing Nodes</h4>
        </div>
        <div class="edge-nodes-grid">
          <div *ngFor="let node of edgeNodes" class="edge-node-card" [class]="node.status.toLowerCase()">
            <div class="node-header">
              <span class="node-name">{{ node.name }}</span>
              <span class="node-status" [class]="node.status.toLowerCase()">{{ node.status }}</span>
            </div>
            <div class="node-location">
              <span class="material-icons">location_on</span>
              {{ node.location }}
            </div>
            <div class="node-resources">
              <div class="resource">
                <span class="res-label">CPU</span>
                <div class="res-bar">
                  <div class="res-fill" [style.width.%]="node.resources.cpuUsage" [class]="getResourceClass(node.resources.cpuUsage)"></div>
                </div>
                <span class="res-value">{{ node.resources.cpuUsage }}%</span>
              </div>
              <div class="resource">
                <span class="res-label">MEM</span>
                <div class="res-bar">
                  <div class="res-fill" [style.width.%]="node.resources.memoryUsage" [class]="getResourceClass(node.resources.memoryUsage)"></div>
                </div>
                <span class="res-value">{{ node.resources.memoryUsage }}%</span>
              </div>
            </div>
            <div class="node-footer">
              <span class="latency">
                <span class="material-icons">speed</span>
                {{ node.latency }}ms
              </span>
              <span class="sync-status" [class]="node.syncStatus.toLowerCase()">
                {{ node.syncStatus }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .digital-twin-viewer {
      background: white;
      border-radius: 12px;
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
      overflow: hidden;
      font-family: 'IBM Plex Sans', sans-serif;
    }

    .viewer-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 20px 24px;
      background: white;
      border-bottom: 2px solid #f3f4f6;
    }

    .header-left {
      display: flex;
      align-items: center;
      gap: 16px;
    }

    .header-left .material-icons {
      font-size: 32px;
      color: #3b82f6;
      padding: 10px;
      background: #eff6ff;
      border-radius: 12px;
    }

    .header-text h3 {
      margin: 0 0 4px 0;
      font-size: 1.125rem;
      font-weight: 600;
      color: #1f2937;
    }

    .twin-count {
      font-size: 0.875rem;
      color: #6b7280;
      font-weight: 500;
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .twin-count::before {
      content: '';
      width: 6px;
      height: 6px;
      background: #10b981;
      border-radius: 50%;
      display: inline-block;
      animation: pulse 2s ease-in-out infinite;
    }

    @keyframes pulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.5; }
    }

    .header-actions {
      display: flex;
      gap: 8px;
      background: #f9fafb;
      padding: 4px;
      border-radius: 10px;
    }

    .view-btn {
      width: 40px;
      height: 40px;
      border-radius: 8px;
      border: none;
      background: transparent;
      color: #6b7280;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s ease;
    }

    .view-btn:hover {
      background: white;
      color: #3b82f6;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
    }

    .view-btn.active {
      background: white;
      color: #3b82f6;
      box-shadow: 0 2px 8px rgba(59, 130, 246, 0.2);
    }

    .sync-status-bar {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 12px 20px;
      background: #F0FDFA;
      border-bottom: 1px solid #99F6E4;
      overflow-x: auto;
    }

    .sync-item {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-shrink: 0;
    }

    .sync-item .twin-name {
      font-size: 12px;
      color: #374151;
      font-weight: 500;
    }

    .sync-badge {
      font-size: 10px;
      padding: 2px 8px;
      border-radius: 4px;
      font-weight: 500;
      text-transform: uppercase;
    }

    .sync-badge.synced { background: #D1FAE5; color: #059669; }
    .sync-badge.updating { background: #DBEAFE; color: #1E40AF; }
    .sync-badge.stale { background: #FEF3C7; color: #D97706; }
    .sync-badge.disconnected { background: #FEE2E2; color: #DC2626; }

    .sync-summary {
      margin-left: auto;
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 11px;
      color: #6B7280;
    }

    .sync-summary .material-icons {
      font-size: 14px;
    }

    /* Grid View */
    .twins-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 16px;
      padding: 20px;
    }

    .twin-card {
      background: #F9FAFB;
      border-radius: 10px;
      padding: 16px;
      border: 1px solid #E5E7EB;
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .twin-card:hover {
      border-color: #06B6D4;
      box-shadow: 0 4px 12px rgba(6, 182, 212, 0.15);
    }

    .twin-card.selected {
      border-color: #06B6D4;
      box-shadow: 0 0 0 3px rgba(6, 182, 212, 0.2);
    }

    .twin-card.synced { border-left: 3px solid #10B981; }
    .twin-card.updating { border-left: 3px solid #3B82F6; }
    .twin-card.stale { border-left: 3px solid #F59E0B; }
    .twin-card.disconnected { border-left: 3px solid #EF4444; }

    .twin-header {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 14px;
    }

    .twin-icon {
      width: 40px;
      height: 40px;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
    }

    .twin-icon.device { background: #0891B2; }
    .twin-icon.production_line { background: #7C3AED; }
    .twin-icon.factory_floor { background: #059669; }
    .twin-icon.process { background: #D97706; }
    .twin-icon.network_segment { background: #DC2626; }

    .twin-info {
      flex: 1;
    }

    .twin-info .twin-name {
      display: block;
      font-size: 14px;
      font-weight: 600;
      color: #1F2937;
    }

    .twin-info .twin-type {
      font-size: 11px;
      color: #6B7280;
    }

    .health-indicator {
      width: 44px;
      height: 44px;
      position: relative;
    }

    .health-ring {
      width: 100%;
      height: 100%;
    }

    .health-value {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      font-size: 11px;
      font-weight: 700;
      color: #374151;
    }

    .twin-metrics {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 8px;
      margin-bottom: 12px;
    }

    .metric {
      background: white;
      padding: 8px;
      border-radius: 6px;
      text-align: center;
    }

    .metric-label {
      display: block;
      font-size: 10px;
      color: #9CA3AF;
      margin-bottom: 2px;
    }

    .metric-value {
      font-size: 14px;
      font-weight: 600;
      color: #374151;
    }

    .twin-relationships {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 10px;
    }

    .rel-label {
      font-size: 11px;
      color: #6B7280;
    }

    .rel-badges {
      display: flex;
      gap: 4px;
    }

    .rel-badge {
      font-size: 9px;
      padding: 2px 6px;
      border-radius: 4px;
      text-transform: uppercase;
    }

    .rel-badge.depends_on { background: #DBEAFE; color: #1E40AF; }
    .rel-badge.controls { background: #F3E8FF; color: #7C3AED; }
    .rel-badge.feeds_into { background: #D1FAE5; color: #059669; }
    .rel-badge.monitors { background: #FEF3C7; color: #D97706; }
    .rel-badge.backs_up { background: #E0E7FF; color: #4338CA; }

    .twin-alerts {
      margin-bottom: 10px;
    }

    .alert-item {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 11px;
      padding: 6px 8px;
      background: white;
      border-radius: 4px;
      margin-bottom: 4px;
    }

    .alert-item .material-icons {
      font-size: 14px;
    }

    .alert-item .material-icons.error { color: #DC2626; }
    .alert-item .material-icons.warning { color: #F59E0B; }
    .alert-item .material-icons.info { color: #3B82F6; }

    .alert-message {
      color: #4B5563;
    }

    .twin-footer {
      display: flex;
      justify-content: space-between;
      padding-top: 10px;
      border-top: 1px solid #E5E7EB;
    }

    .sync-info, .virtual-sensors {
      display: flex;
      align-items: center;
      gap: 4px;
      font-size: 11px;
      color: #6B7280;
    }

    .sync-info .material-icons, .virtual-sensors .material-icons {
      font-size: 14px;
    }

    /* New Card Styles */
    .health-badge {
      padding: 4px 10px;
      border-radius: 12px;
      color: white;
      font-size: 12px;
      font-weight: 600;
    }

    .twin-status-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 12px;
      padding-bottom: 12px;
      border-bottom: 1px solid #E5E7EB;
    }

    .status-badge {
      display: flex;
      align-items: center;
      gap: 4px;
      padding: 4px 10px;
      border-radius: 6px;
      font-size: 11px;
      font-weight: 600;
      text-transform: uppercase;
    }

    .status-badge.synced {
      background: #D1FAE5;
      color: #059669;
    }

    .status-badge .material-icons {
      font-size: 14px;
    }

    .sync-time {
      font-size: 11px;
      color: #6B7280;
    }

    .twin-metrics-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 8px;
      margin-bottom: 12px;
    }

    .metric-item {
      background: white;
      padding: 10px 8px;
      border-radius: 8px;
      text-align: center;
      border: 1px solid #E5E7EB;
    }

    .metric-item .metric-value {
      display: block;
      font-size: 18px;
      font-weight: 700;
      color: #0891B2;
      margin-bottom: 2px;
    }

    .metric-item .metric-label {
      display: block;
      font-size: 10px;
      color: #6B7280;
      text-transform: capitalize;
    }

    .twin-sensors {
      background: #F0FDFA;
      border-radius: 8px;
      padding: 10px;
      margin-bottom: 12px;
    }

    .sensors-header {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 12px;
      font-weight: 600;
      color: #0891B2;
      margin-bottom: 8px;
    }

    .sensors-header .material-icons {
      font-size: 16px;
    }

    .sensors-list {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .sensor-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 6px 8px;
      background: white;
      border-radius: 6px;
      font-size: 11px;
    }

    .sensor-name {
      color: #374151;
      font-weight: 500;
    }

    .sensor-value {
      color: #0891B2;
      font-weight: 600;
    }

    .twin-connection {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 11px;
      padding-top: 10px;
      border-top: 1px solid #E5E7EB;
    }

    .connection-label {
      color: #6B7280;
    }

    .connection-target {
      color: #7C3AED;
      font-weight: 500;
    }

    /* Topology View */
    .topology-view {
      padding: 20px;
      min-height: 400px;
    }

    .topology-svg {
      width: 100%;
      height: 350px;
      background: #F9FAFB;
      border-radius: 8px;
    }

    .connection-path {
      stroke-dasharray: 5, 3;
      opacity: 0.6;
      transition: all 0.3s ease;
    }

    .connection-path.active {
      stroke-dasharray: none;
      opacity: 1;
      stroke-width: 3;
    }

    .node-rect {
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .node-rect:hover {
      filter: brightness(1.1);
    }

    .node-rect.selected {
      stroke-width: 4;
    }

    .node-name {
      font-size: 11px;
      font-weight: 600;
      fill: white;
    }

    .node-status {
      font-size: 9px;
      fill: rgba(255, 255, 255, 0.8);
    }

    .health-badge {
      stroke: white;
      stroke-width: 2;
    }

    .health-text {
      font-size: 9px;
      font-weight: 700;
      fill: white;
    }

    /* 3D View */
    .view-3d {
      padding: 24px;
      min-height: 450px;
    }

    .view-3d-content {
      background: linear-gradient(135deg, #f9fafb 0%, #ffffff 100%);
      border: 2px solid #e5e7eb;
      border-radius: 16px;
      padding: 48px 40px;
      text-align: center;
      position: relative;
      overflow: hidden;
    }

    .view-3d-content::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 4px;
      background: linear-gradient(90deg, #3b82f6, #8b5cf6, #ec4899);
    }

    .view-3d-content .material-icons {
      font-size: 56px;
      margin-bottom: 16px;
      color: #3b82f6;
      background: #eff6ff;
      padding: 16px;
      border-radius: 16px;
      display: inline-flex;
    }

    .view-3d-content h4 {
      margin: 0 0 8px;
      font-size: 1.25rem;
      font-weight: 600;
      color: #1f2937;
    }

    .view-3d-content p {
      margin: 0 0 32px;
      color: #6b7280;
      font-size: 0.9375rem;
    }

    .mock-3d-scene {
      position: relative;
      height: 240px;
      perspective: 1200px;
      margin-bottom: 32px;
      background: radial-gradient(circle at center, #f3f4f6 0%, #e5e7eb 100%);
      border-radius: 12px;
      padding: 20px;
    }

    .scene-layer {
      position: absolute;
      width: 100%;
      height: 100%;
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 40px;
      transform-style: preserve-3d;
      animation: rotate3d 20s linear infinite;
    }

    @keyframes rotate3d {
      from { transform: rotateY(0deg); }
      to { transform: rotateY(360deg); }
    }

    .scene-layer:nth-child(1) {
      transform: translateZ(0px);
      animation-delay: 0s;
    }
    .scene-layer:nth-child(2) {
      transform: translateZ(40px) scale(0.85);
      opacity: 0.6;
      animation-delay: -6.67s;
    }
    .scene-layer:nth-child(3) {
      transform: translateZ(80px) scale(0.7);
      opacity: 0.3;
      animation-delay: -13.33s;
    }

    .scene-object {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
    }

    .object-indicator {
      width: 48px;
      height: 48px;
      border-radius: 12px;
      border: 2px solid white;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      position: relative;
      animation: float 3s ease-in-out infinite;
    }

    @keyframes float {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-10px); }
    }

    .object-indicator::before {
      content: '';
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: white;
      box-shadow: 0 0 8px rgba(255, 255, 255, 0.8);
    }

    .object-indicator.synced { background: linear-gradient(135deg, #10B981, #059669); }
    .object-indicator.updating { background: linear-gradient(135deg, #3B82F6, #1E40AF); }
    .object-indicator.stale { background: linear-gradient(135deg, #F59E0B, #D97706); }
    .object-indicator.disconnected { background: linear-gradient(135deg, #EF4444, #DC2626); }

    .object-label {
      font-size: 0.6875rem;
      color: #1f2937;
      font-weight: 600;
      background: white;
      padding: 4px 10px;
      border-radius: 6px;
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
      border: 1px solid #e5e7eb;
    }

    .scene-controls {
      display: flex;
      justify-content: center;
      gap: 12px;
      background: white;
      padding: 8px;
      border-radius: 12px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
      border: 1px solid #e5e7eb;
      display: inline-flex;
    }

    .control-btn {
      width: 48px;
      height: 48px;
      border-radius: 10px;
      border: 1px solid #e5e7eb;
      background: #f9fafb;
      color: #6b7280;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s ease;
      position: relative;
    }

    .control-btn:hover {
      background: white;
      color: #3b82f6;
      border-color: #3b82f6;
      box-shadow: 0 2px 8px rgba(59, 130, 246, 0.2);
      transform: translateY(-2px);
    }

    .control-btn:active {
      transform: translateY(0);
    }

    .control-btn .material-icons {
      font-size: 24px;
    }

    /* Twin Detail */
    .twin-detail {
      background: #F0FDFA;
      border-top: 1px solid #99F6E4;
      padding: 16px 20px;
    }

    .detail-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
    }

    .detail-header h4 {
      margin: 0;
      font-size: 14px;
      font-weight: 600;
      color: #0E7490;
    }

    .close-btn {
      background: none;
      border: none;
      color: #6B7280;
      cursor: pointer;
    }

    .section-title {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 12px;
      font-weight: 600;
      color: #374151;
      margin-bottom: 12px;
    }

    .section-title .material-icons {
      font-size: 16px;
      color: #0891B2;
    }

    .sensors-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
      gap: 10px;
      margin-bottom: 16px;
    }

    .sensor-card {
      background: white;
      border-radius: 8px;
      padding: 12px;
      border: 1px solid #E5E7EB;
    }

    .sensor-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;
    }

    .sensor-name {
      font-size: 12px;
      font-weight: 600;
      color: #1F2937;
    }

    .accuracy-badge {
      font-size: 9px;
      background: #D1FAE5;
      color: #059669;
      padding: 2px 6px;
      border-radius: 4px;
    }

    .sensor-value {
      margin-bottom: 6px;
    }

    .sensor-value .value {
      font-size: 20px;
      font-weight: 700;
      color: #0891B2;
    }

    .sensor-value .unit {
      font-size: 12px;
      color: #6B7280;
      margin-left: 4px;
    }

    .sensor-source {
      font-size: 10px;
      color: #9CA3AF;
    }

    .simulation-section {
      margin-top: 16px;
    }

    .capabilities-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .sim-capability {
      display: flex;
      align-items: center;
      gap: 12px;
      background: white;
      padding: 10px 12px;
      border-radius: 8px;
      border: 1px solid #E5E7EB;
    }

    .cap-name {
      flex: 1;
      font-size: 12px;
      font-weight: 500;
      color: #374151;
    }

    .cap-accuracy {
      font-size: 11px;
      color: #059669;
    }

    .run-btn {
      display: flex;
      align-items: center;
      gap: 4px;
      font-size: 11px;
      padding: 6px 10px;
      border-radius: 6px;
      background: #0891B2;
      color: white;
      border: none;
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .run-btn:hover {
      background: #0E7490;
    }

    .run-btn .material-icons {
      font-size: 14px;
    }

    /* Edge Nodes */
    .edge-nodes-section {
      padding: 16px 20px;
      background: #F9FAFB;
      border-top: 1px solid #E5E7EB;
    }

    .section-header {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 12px;
    }

    .section-header .material-icons {
      color: #6366F1;
    }

    .section-header h4 {
      margin: 0;
      font-size: 14px;
      font-weight: 600;
      color: #1F2937;
    }

    .edge-nodes-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 12px;
    }

    .edge-node-card {
      background: white;
      border-radius: 8px;
      padding: 12px;
      border: 1px solid #E5E7EB;
    }

    .edge-node-card.active { border-left: 3px solid #10B981; }
    .edge-node-card.degraded { border-left: 3px solid #F59E0B; }
    .edge-node-card.offline { border-left: 3px solid #EF4444; }
    .edge-node-card.maintenance { border-left: 3px solid #6366F1; }

    .node-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;
    }

    .node-header .node-name {
      font-size: 13px;
      font-weight: 600;
      color: #1F2937;
    }

    .node-header .node-status {
      font-size: 10px;
      padding: 2px 8px;
      border-radius: 4px;
      text-transform: uppercase;
    }

    .node-status.active { background: #D1FAE5; color: #059669; }
    .node-status.degraded { background: #FEF3C7; color: #D97706; }
    .node-status.offline { background: #FEE2E2; color: #DC2626; }
    .node-status.maintenance { background: #E0E7FF; color: #4338CA; }

    .node-location {
      display: flex;
      align-items: center;
      gap: 4px;
      font-size: 11px;
      color: #6B7280;
      margin-bottom: 10px;
    }

    .node-location .material-icons {
      font-size: 14px;
    }

    .node-resources {
      margin-bottom: 10px;
    }

    .resource {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 6px;
    }

    .res-label {
      width: 30px;
      font-size: 10px;
      color: #6B7280;
    }

    .res-bar {
      flex: 1;
      height: 6px;
      background: #E5E7EB;
      border-radius: 3px;
      overflow: hidden;
    }

    .res-fill {
      height: 100%;
      border-radius: 3px;
      transition: width 0.3s ease;
    }

    .res-fill.normal { background: #10B981; }
    .res-fill.warning { background: #F59E0B; }
    .res-fill.critical { background: #EF4444; }

    .res-value {
      width: 35px;
      font-size: 10px;
      color: #374151;
      text-align: right;
    }

    .node-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-top: 8px;
      border-top: 1px solid #E5E7EB;
    }

    .latency {
      display: flex;
      align-items: center;
      gap: 4px;
      font-size: 11px;
      color: #6B7280;
    }

    .latency .material-icons {
      font-size: 14px;
    }

    .node-footer .sync-status {
      font-size: 10px;
      padding: 2px 6px;
      border-radius: 4px;
    }

    .sync-status.synced { background: #D1FAE5; color: #059669; }
    .sync-status.pending { background: #FEF3C7; color: #D97706; }
    .sync-status.conflict { background: #FEE2E2; color: #DC2626; }
  `],
  animations: [
    trigger('fadeIn', [
      transition(':enter', [
        style({ opacity: 0 }),
        animate('300ms ease-out', style({ opacity: 1 }))
      ])
    ]),
    trigger('slideIn', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(20px)' }),
        animate('300ms ease-out', style({ opacity: 1, transform: 'translateY(0)' }))
      ])
    ])
  ]
})
export class DigitalTwinViewerComponentR1 implements OnInit {
  @Input() twins: DigitalTwin[] = [];
  @Input() edgeNodes: EdgeNode[] = [];
  @Output() twinSelected = new EventEmitter<DigitalTwin>();
  @Output() runSimulation = new EventEmitter<any>();

  // Internal display twins - always uses our fake data
  displayTwins: DigitalTwin[] = [];

  viewMode: 'grid' | 'topology' | '3d' = 'grid';
  selectedTwin: DigitalTwin | null = null;

  topologyWidth = 800;
  topologyHeight = 350;
  topologyNodes: any[] = [];
  topologyConnections: any[] = [];

  private typeIcons: Record<string, string> = {
    'DEVICE': 'memory',
    'PRODUCTION_LINE': 'linear_scale',
    'FACTORY_FLOOR': 'factory',
    'PROCESS': 'settings',
    'NETWORK_SEGMENT': 'lan'
  };

  private typeColors: Record<string, { fill: string; stroke: string }> = {
    'DEVICE': { fill: '#0891B2', stroke: '#06B6D4' },
    'PRODUCTION_LINE': { fill: '#7C3AED', stroke: '#8B5CF6' },
    'FACTORY_FLOOR': { fill: '#059669', stroke: '#10B981' },
    'PROCESS': { fill: '#D97706', stroke: '#F59E0B' },
    'NETWORK_SEGMENT': { fill: '#DC2626', stroke: '#EF4444' }
  };

  constructor(private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    // Always use our fake data for display
    this.displayTwins = this.getDefaultTwins();
    this.buildTopology();
    // Trigger change detection for OnPush strategy
    this.cdr.markForCheck();
  }

  private getDefaultTwins(): DigitalTwin[] {
    const now = new Date();
    // Set sync time to 05:30:00 today
    const syncTime = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 5, 30, 0);

    return [
      {
        id: 'twin-plc-line-03',
        physicalAssetId: 'plc-003',
        name: 'PLC-LINE-03 Digital Twin',
        type: 'PRODUCTION_LINE',
        status: 'SYNCED',
        lastSyncedAt: syncTime,
        syncInterval: 5000,
        currentState: {
          timestamp: syncTime,
          properties: { mode: 'automatic', speed: 95 },
          metrics: { throughput: 1250, efficiency: 94.5, uptime: 99.2 },
          relationships: [
            { targetTwinId: 'twin-scada-main', relationshipType: 'DEPENDS_ON', strength: 0.9 }
          ],
          alerts: [],
          healthScore: 96
        },
        historicalStates: [],
        simulationCapabilities: [
          { id: 'sim-1', name: 'Load Test', description: 'Simulate high load', inputParameters: [], outputMetrics: ['throughput'], avgExecutionTime: 5000, accuracyScore: 92 }
        ],
        virtualSensors: [
          { id: 'vs-1', name: 'Predicted Output', type: 'prediction', calculatedFrom: ['speed', 'efficiency'], currentValue: 1180, unit: 'units/hr', accuracy: 94 },
          { id: 'vs-2', name: 'Energy Consumption', type: 'derived', calculatedFrom: ['power', 'runtime'], currentValue: 42.5, unit: 'kWh', accuracy: 97 }
        ]
      },
      {
        id: 'twin-scada-main',
        physicalAssetId: 'scada-001',
        name: 'SCADA-MAIN Digital Twin',
        type: 'NETWORK_SEGMENT',
        status: 'SYNCED',
        lastSyncedAt: syncTime,
        syncInterval: 3000,
        currentState: {
          timestamp: syncTime,
          properties: { connections: 24, protocol: 'Modbus TCP' },
          metrics: { latency: 12, packetLoss: 0.01, bandwidth: 85 },
          relationships: [
            { targetTwinId: 'twin-robot-assembly', relationshipType: 'CONTROLS', strength: 0.85 }
          ],
          alerts: [],
          healthScore: 98
        },
        historicalStates: [],
        simulationCapabilities: [
          { id: 'sim-2', name: 'Network Stress', description: 'Simulate network congestion', inputParameters: [], outputMetrics: ['latency'], avgExecutionTime: 3000, accuracyScore: 88 }
        ],
        virtualSensors: [
          { id: 'vs-3', name: 'Predicted Latency', type: 'prediction', calculatedFrom: ['connections', 'bandwidth'], currentValue: 15, unit: 'ms', accuracy: 91 },
          { id: 'vs-4', name: 'Health Index', type: 'derived', calculatedFrom: ['latency', 'packetLoss'], currentValue: 98.5, unit: '%', accuracy: 95 }
        ]
      },
      {
        id: 'twin-robot-assembly',
        physicalAssetId: 'robot-asm-01',
        name: 'Robot Assembly Line Twin',
        type: 'DEVICE',
        status: 'SYNCED',
        lastSyncedAt: syncTime,
        syncInterval: 2000,
        currentState: {
          timestamp: syncTime,
          properties: { armStatus: 'operational', cycleTime: 8.5 },
          metrics: { cyclesCompleted: 4520, accuracy: 99.7, temperature: 42 },
          relationships: [
            { targetTwinId: 'twin-plc-line-03', relationshipType: 'FEEDS_INTO', strength: 0.95 }
          ],
          alerts: [],
          healthScore: 94
        },
        historicalStates: [],
        simulationCapabilities: [
          { id: 'sim-3', name: 'Cycle Optimization', description: 'Optimize robot cycles', inputParameters: [], outputMetrics: ['cycleTime'], avgExecutionTime: 4000, accuracyScore: 90 }
        ],
        virtualSensors: [
          { id: 'vs-5', name: 'Wear Prediction', type: 'prediction', calculatedFrom: ['cyclesCompleted', 'temperature'], currentValue: 2.3, unit: '%', accuracy: 89 },
          { id: 'vs-6', name: 'Next Maintenance', type: 'derived', calculatedFrom: ['runtime', 'cycles'], currentValue: 168, unit: 'hours', accuracy: 86 }
        ]
      }
    ];
  }

  private buildTopology(): void {
    if (this.displayTwins.length === 0) return;

    const centerX = this.topologyWidth / 2;
    const centerY = this.topologyHeight / 2;
    const radiusX = (this.topologyWidth - 200) / 2;
    const radiusY = (this.topologyHeight - 100) / 2;

    this.topologyNodes = this.displayTwins.map((twin, i) => {
      const angle = (i / this.displayTwins.length) * Math.PI * 2 - Math.PI / 2;
      const colors = this.typeColors[twin.type] || { fill: '#6B7280', stroke: '#9CA3AF' };

      return {
        id: twin.id,
        name: twin.name.length > 12 ? twin.name.substring(0, 12) + '...' : twin.name,
        x: centerX + Math.cos(angle) * radiusX,
        y: centerY + Math.sin(angle) * radiusY,
        fill: colors.fill,
        stroke: colors.stroke,
        status: twin.status,
        health: twin.currentState.healthScore
      };
    });

    // Build connections based on relationships
    this.topologyConnections = [];
    this.displayTwins.forEach(twin => {
      twin.currentState.relationships.forEach(rel => {
        const sourceNode = this.topologyNodes.find(n => n.id === twin.id);
        const targetNode = this.topologyNodes.find(n => n.id === rel.targetTwinId);

        if (sourceNode && targetNode) {
          const midX = (sourceNode.x + targetNode.x) / 2;
          const midY = (sourceNode.y + targetNode.y) / 2 - 20;

          this.topologyConnections.push({
            path: `M ${sourceNode.x} ${sourceNode.y} Q ${midX} ${midY} ${targetNode.x} ${targetNode.y}`,
            color: '#94A3B8',
            active: rel.strength > 0.7
          });
        }
      });
    });
  }

  getTwinIcon(type: string): string {
    return this.typeIcons[type] || 'devices';
  }

  formatTwinType(type: string): string {
    return type.split('_').map(w => w.charAt(0) + w.slice(1).toLowerCase()).join(' ');
  }

  formatRelType(type: string): string {
    return type.split('_').join(' ');
  }

  getHealthColor(health: number): string {
    if (health >= 80) return '#10B981';
    if (health >= 60) return '#F59E0B';
    return '#EF4444';
  }

  getTopMetrics(twin: DigitalTwin): { name: string; value: number }[] {
    const metrics = twin.currentState.metrics;
    return Object.entries(metrics)
      .slice(0, 3)
      .map(([name, value]) => ({ name, value: value as number }));
  }

  formatTimeAgo(date: Date): string {
    const now = new Date();
    const diff = Math.floor((now.getTime() - new Date(date).getTime()) / 1000);

    if (diff < 60) return `${diff}s ago`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    return `${Math.floor(diff / 3600)}h ago`;
  }

  getLatestSync(): Date {
    if (this.displayTwins.length === 0) return new Date();
    return this.displayTwins.reduce((latest, twin) =>
      new Date(twin.lastSyncedAt) > latest ? new Date(twin.lastSyncedAt) : latest
    , new Date(0));
  }

  selectTwin(twin: DigitalTwin): void {
    this.selectedTwin = twin;
    this.twinSelected.emit(twin);
  }

  selectTwinById(id: string): void {
    const twin = this.displayTwins.find(t => t.id === id);
    if (twin) {
      this.selectTwin(twin);
    }
  }

  getResourceClass(usage: number): string {
    if (usage < 60) return 'normal';
    if (usage < 85) return 'warning';
    return 'critical';
  }

  getConnectionTarget(twin: DigitalTwin): string {
    if (twin.currentState.relationships.length === 0) return 'None';
    const rel = twin.currentState.relationships[0];
    const targetTwin = this.displayTwins.find(t => t.id === rel.targetTwinId);
    return targetTwin ? targetTwin.name : rel.targetTwinId;
  }
}
