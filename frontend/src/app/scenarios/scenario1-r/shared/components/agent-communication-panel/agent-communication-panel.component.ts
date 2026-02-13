import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { trigger, transition, style, animate, stagger, query } from '@angular/animations';
import {
  AgentCommunication,
  InterAgentMessage,
  Agent
} from '../../../models/agentic-system.models';

interface MessageThread {
  id: string;
  messages: InterAgentMessage[];
  participants: string[];
  topic: string;
  isExpanded: boolean;
}

@Component({
  selector: 'app-agent-communication-panel-r1',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="communication-panel">
      <!-- Header -->
      <div class="panel-header">
        <div class="header-left">
          <span class="material-icons">forum</span>
          <h3>Agent Communications</h3>
          <span class="message-count">{{ totalMessages }} messages</span>
        </div>
        <div class="header-actions">
          <button class="filter-btn" [class.active]="viewMode === 'timeline'" (click)="viewMode = 'timeline'">
            <span class="material-icons">view_timeline</span>
          </button>
          <button class="filter-btn" [class.active]="viewMode === 'threads'" (click)="viewMode = 'threads'">
            <span class="material-icons">chat</span>
          </button>
          <button class="filter-btn" [class.active]="viewMode === 'network'" (click)="viewMode = 'network'">
            <span class="material-icons">hub</span>
          </button>
        </div>
      </div>

      <!-- Message Stats -->
      <div class="message-stats">
        <div class="stat-item" *ngFor="let stat of messageStats">
          <span class="stat-value">{{ stat.value }}</span>
          <span class="stat-label">{{ stat.label }}</span>
        </div>
      </div>

      <!-- Timeline View -->
      <div class="timeline-view" *ngIf="viewMode === 'timeline'" [@staggerIn]>
        <div
          *ngFor="let message of recentMessages; let i = index"
          class="message-item"
          [class]="message.priority.toLowerCase()"
          [@messageSlide]>
          <div class="message-connector">
            <div class="connector-dot" [class]="getAgentColor(message.fromAgentRole)"></div>
            <div class="connector-line" *ngIf="i < recentMessages.length - 1"></div>
          </div>
          <div class="message-card">
            <div class="message-header">
              <div class="from-agent">
                <span class="agent-avatar" [class]="getAgentColor(message.fromAgentRole)">
                  <span class="material-icons">{{ getAgentIcon(message.fromAgentRole) }}</span>
                </span>
                <div class="agent-info">
                  <span class="agent-name">{{ message.fromAgentName }}</span>
                  <span class="agent-role">{{ formatRole(message.fromAgentRole) }}</span>
                </div>
              </div>
              <div class="message-meta">
                <span class="message-type" [class]="message.messageType.toLowerCase()">
                  {{ formatMessageType(message.messageType) }}
                </span>
                <span class="timestamp">{{ formatTime(message.timestamp) }}</span>
              </div>
            </div>
            <div class="message-direction">
              <span class="material-icons">arrow_forward</span>
              <span class="to-agent">{{ message.toAgentName === 'ALL_AGENTS' ? 'Broadcast' : message.toAgentName }}</span>
            </div>
            <div class="message-body">
              <div class="message-subject">{{ message.subject }}</div>
              <p class="message-content">{{ message.content }}</p>
            </div>
            <div class="message-footer">
              <span class="priority-badge" [class]="message.priority.toLowerCase()">
                {{ message.priority }}
              </span>
              <span class="ack-status" [class.acknowledged]="message.acknowledged">
                <span class="material-icons">{{ message.acknowledged ? 'check_circle' : 'pending' }}</span>
                {{ message.acknowledged ? 'Acknowledged' : 'Pending' }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- Threads View -->
      <div class="threads-view" *ngIf="viewMode === 'threads'">
        <div
          *ngFor="let thread of messageThreads"
          class="thread-card"
          [class.expanded]="thread.isExpanded">
          <div class="thread-header" (click)="toggleThread(thread)">
            <div class="thread-info">
              <span class="thread-icon">
                <span class="material-icons">{{ thread.isExpanded ? 'expand_less' : 'expand_more' }}</span>
              </span>
              <div class="thread-details">
                <span class="thread-topic">{{ thread.topic }}</span>
                <span class="thread-meta">
                  {{ thread.messages.length }} messages · {{ thread.participants.length }} agents
                </span>
              </div>
            </div>
            <div class="participant-avatars">
              <span
                *ngFor="let participant of thread.participants.slice(0, 3)"
                class="participant-avatar"
                [title]="participant">
                {{ participant.charAt(0) }}
              </span>
              <span *ngIf="thread.participants.length > 3" class="more-participants">
                +{{ thread.participants.length - 3 }}
              </span>
            </div>
          </div>
          <div class="thread-messages" *ngIf="thread.isExpanded">
            <div
              *ngFor="let msg of thread.messages"
              class="thread-message">
              <span class="msg-avatar" [class]="getAgentColor(msg.fromAgentRole)">
                {{ msg.fromAgentName.charAt(0) }}
              </span>
              <div class="msg-content">
                <div class="msg-header">
                  <span class="msg-sender">{{ msg.fromAgentName }}</span>
                  <span class="msg-time">{{ formatTime(msg.timestamp) }}</span>
                </div>
                <p class="msg-text">{{ msg.content }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Network View -->
      <div class="network-view" *ngIf="viewMode === 'network'">
        <svg class="network-graph" [attr.viewBox]="'0 0 ' + networkWidth + ' ' + networkHeight">
          <!-- Connections -->
          <g class="connections">
            <line
              *ngFor="let conn of networkConnections"
              [attr.x1]="conn.x1"
              [attr.y1]="conn.y1"
              [attr.x2]="conn.x2"
              [attr.y2]="conn.y2"
              [attr.stroke-width]="conn.weight"
              [attr.stroke]="conn.color"
              class="connection-line"/>
          </g>
          <!-- Nodes -->
          <g class="nodes">
            <g
              *ngFor="let node of networkNodes"
              class="node"
              [attr.transform]="'translate(' + node.x + ',' + node.y + ')'">
              <circle
                [attr.r]="node.radius"
                [attr.fill]="node.color"
                class="node-circle"/>
              <text
                dy="35"
                text-anchor="middle"
                class="node-label">
                {{ node.shortName }}
              </text>
              <text
                dy="-28"
                text-anchor="middle"
                class="node-count">
                {{ node.messageCount }}
              </text>
            </g>
          </g>
        </svg>
        <div class="network-legend">
          <div class="legend-item" *ngFor="let agent of agents">
            <span class="legend-dot" [style.background]="getAgentHexColor(agent.role)"></span>
            <span class="legend-label">{{ agent.name }}</span>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div class="empty-state" *ngIf="totalMessages === 0">
        <span class="material-icons">speaker_notes_off</span>
        <p>No agent communications yet</p>
        <span class="hint">Messages will appear here as agents coordinate</span>
      </div>
    </div>
  `,
  styles: [`
    .communication-panel {
      background: white;
      border-radius: 12px;
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
      overflow: hidden;
      font-family: 'IBM Plex Sans', sans-serif;
    }

    .panel-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px 20px;
      background: linear-gradient(135deg, #1E40AF 0%, #3B82F6 100%);
      color: white;
    }

    .header-left {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .header-left .material-icons {
      font-size: 24px;
    }

    .header-left h3 {
      margin: 0;
      font-size: 16px;
      font-weight: 600;
    }

    .message-count {
      font-size: 12px;
      background: rgba(255, 255, 255, 0.2);
      padding: 4px 10px;
      border-radius: 12px;
    }

    .header-actions {
      display: flex;
      gap: 8px;
    }

    .filter-btn {
      width: 36px;
      height: 36px;
      border-radius: 8px;
      border: none;
      background: rgba(255, 255, 255, 0.15);
      color: white;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s ease;
    }

    .filter-btn:hover {
      background: rgba(255, 255, 255, 0.25);
    }

    .filter-btn.active {
      background: rgba(255, 255, 255, 0.35);
    }

    .message-stats {
      display: flex;
      padding: 16px 20px;
      gap: 24px;
      background: #F9FAFB;
      border-bottom: 1px solid #E5E7EB;
    }

    .stat-item {
      display: flex;
      flex-direction: column;
      align-items: center;
    }

    .stat-value {
      font-size: 20px;
      font-weight: 700;
      color: #1E40AF;
    }

    .stat-label {
      font-size: 11px;
      color: #6B7280;
      text-transform: uppercase;
    }

    .timeline-view {
      padding: 20px;
      max-height: 500px;
      overflow-y: auto;
    }

    .message-item {
      display: flex;
      gap: 16px;
      margin-bottom: 16px;
    }

    .message-connector {
      display: flex;
      flex-direction: column;
      align-items: center;
      width: 20px;
    }

    .connector-dot {
      width: 12px;
      height: 12px;
      border-radius: 50%;
      flex-shrink: 0;
    }

    .connector-dot.orchestrator { background: #1E40AF; }
    .connector-dot.sentinel { background: #EF4444; }
    .connector-dot.investigator { background: #8B5CF6; }
    .connector-dot.strategist { background: #10B981; }
    .connector-dot.mapper { background: #F59E0B; }
    .connector-dot.guardian { background: #EC4899; }
    .connector-dot.controller { background: #06B6D4; }
    .connector-dot.auditor { background: #6366F1; }

    .connector-line {
      width: 2px;
      flex: 1;
      background: #E5E7EB;
      margin-top: 4px;
    }

    .message-card {
      flex: 1;
      background: #F9FAFB;
      border-radius: 10px;
      padding: 14px;
      border: 1px solid #E5E7EB;
      transition: all 0.2s ease;
    }

    .message-card:hover {
      border-color: #3B82F6;
      box-shadow: 0 4px 12px rgba(59, 130, 246, 0.1);
    }

    .message-item.urgent .message-card {
      border-left: 3px solid #EF4444;
    }

    .message-item.high .message-card {
      border-left: 3px solid #F59E0B;
    }

    .message-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 10px;
    }

    .from-agent {
      display: flex;
      gap: 10px;
      align-items: center;
    }

    .agent-avatar {
      width: 36px;
      height: 36px;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
    }

    .agent-avatar.orchestrator { background: #1E40AF; }
    .agent-avatar.sentinel { background: #EF4444; }
    .agent-avatar.investigator { background: #8B5CF6; }
    .agent-avatar.strategist { background: #10B981; }
    .agent-avatar.mapper { background: #F59E0B; }
    .agent-avatar.guardian { background: #EC4899; }
    .agent-avatar.controller { background: #06B6D4; }
    .agent-avatar.auditor { background: #6366F1; }

    .agent-avatar .material-icons {
      font-size: 18px;
    }

    .agent-info {
      display: flex;
      flex-direction: column;
    }

    .agent-name {
      font-weight: 600;
      font-size: 13px;
      color: #1F2937;
    }

    .agent-role {
      font-size: 11px;
      color: #6B7280;
    }

    .message-meta {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 4px;
    }

    .message-type {
      font-size: 10px;
      padding: 3px 8px;
      border-radius: 4px;
      font-weight: 500;
      text-transform: uppercase;
    }

    .message-type.task_assignment { background: #DBEAFE; color: #1E40AF; }
    .message-type.data_request { background: #E0E7FF; color: #4338CA; }
    .message-type.data_response { background: #D1FAE5; color: #047857; }
    .message-type.status_update { background: #FEF3C7; color: #92400E; }
    .message-type.finding_report { background: #FEE2E2; color: #991B1B; }
    .message-type.coordination { background: #F3E8FF; color: #7C3AED; }
    .message-type.handoff { background: #CFFAFE; color: #0E7490; }
    .message-type.alert { background: #FEE2E2; color: #DC2626; }

    .timestamp {
      font-size: 11px;
      color: #9CA3AF;
    }

    .message-direction {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 0;
      border-bottom: 1px dashed #E5E7EB;
      margin-bottom: 10px;
    }

    .message-direction .material-icons {
      font-size: 16px;
      color: #9CA3AF;
    }

    .to-agent {
      font-size: 12px;
      color: #6B7280;
    }

    .message-body {
      margin-bottom: 12px;
    }

    .message-subject {
      font-weight: 600;
      font-size: 13px;
      color: #1F2937;
      margin-bottom: 6px;
    }

    .message-content {
      font-size: 12px;
      color: #4B5563;
      line-height: 1.5;
      margin: 0;
    }

    .message-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .priority-badge {
      font-size: 10px;
      padding: 3px 8px;
      border-radius: 4px;
      font-weight: 600;
      text-transform: uppercase;
    }

    .priority-badge.urgent { background: #FEE2E2; color: #DC2626; }
    .priority-badge.high { background: #FEF3C7; color: #D97706; }
    .priority-badge.normal { background: #E5E7EB; color: #4B5563; }
    .priority-badge.low { background: #F3F4F6; color: #6B7280; }

    .ack-status {
      display: flex;
      align-items: center;
      gap: 4px;
      font-size: 11px;
      color: #9CA3AF;
    }

    .ack-status .material-icons {
      font-size: 14px;
    }

    .ack-status.acknowledged {
      color: #10B981;
    }

    /* Threads View */
    .threads-view {
      padding: 16px;
      max-height: 500px;
      overflow-y: auto;
    }

    .thread-card {
      background: #F9FAFB;
      border-radius: 10px;
      margin-bottom: 12px;
      border: 1px solid #E5E7EB;
      overflow: hidden;
    }

    .thread-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 14px;
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .thread-header:hover {
      background: #F3F4F6;
    }

    .thread-info {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .thread-icon {
      color: #6B7280;
    }

    .thread-topic {
      font-weight: 600;
      font-size: 13px;
      color: #1F2937;
      display: block;
    }

    .thread-meta {
      font-size: 11px;
      color: #6B7280;
    }

    .participant-avatars {
      display: flex;
      align-items: center;
    }

    .participant-avatar {
      width: 28px;
      height: 28px;
      border-radius: 50%;
      background: #1E40AF;
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 11px;
      font-weight: 600;
      margin-left: -8px;
      border: 2px solid white;
    }

    .participant-avatar:first-child {
      margin-left: 0;
    }

    .more-participants {
      width: 28px;
      height: 28px;
      border-radius: 50%;
      background: #E5E7EB;
      color: #4B5563;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 10px;
      font-weight: 600;
      margin-left: -8px;
      border: 2px solid white;
    }

    .thread-messages {
      padding: 0 14px 14px;
      background: white;
      border-top: 1px solid #E5E7EB;
    }

    .thread-message {
      display: flex;
      gap: 10px;
      padding: 12px 0;
      border-bottom: 1px solid #F3F4F6;
    }

    .thread-message:last-child {
      border-bottom: none;
    }

    .msg-avatar {
      width: 30px;
      height: 30px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-size: 12px;
      font-weight: 600;
      flex-shrink: 0;
    }

    .msg-content {
      flex: 1;
    }

    .msg-header {
      display: flex;
      justify-content: space-between;
      margin-bottom: 4px;
    }

    .msg-sender {
      font-size: 12px;
      font-weight: 600;
      color: #1F2937;
    }

    .msg-time {
      font-size: 10px;
      color: #9CA3AF;
    }

    .msg-text {
      font-size: 12px;
      color: #4B5563;
      margin: 0;
      line-height: 1.4;
    }

    /* Network View */
    .network-view {
      padding: 16px;
    }

    .network-graph {
      width: 100%;
      height: 300px;
      background: #F9FAFB;
      border-radius: 8px;
    }

    .connection-line {
      stroke-opacity: 0.4;
      transition: all 0.3s ease;
    }

    .node-circle {
      stroke: white;
      stroke-width: 2;
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .node-circle:hover {
      stroke-width: 4;
      filter: brightness(1.1);
    }

    .node-label {
      font-size: 10px;
      fill: #374151;
      font-weight: 500;
    }

    .node-count {
      font-size: 11px;
      fill: white;
      font-weight: 700;
    }

    .network-legend {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      margin-top: 12px;
      padding: 12px;
      background: white;
      border-radius: 8px;
      border: 1px solid #E5E7EB;
    }

    .legend-item {
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .legend-dot {
      width: 10px;
      height: 10px;
      border-radius: 50%;
    }

    .legend-label {
      font-size: 11px;
      color: #4B5563;
    }

    /* Empty State */
    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 60px 20px;
      color: #9CA3AF;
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
    trigger('staggerIn', [
      transition('* => *', [
        query(':enter', [
          style({ opacity: 0, transform: 'translateX(-20px)' }),
          stagger(50, [
            animate('300ms ease-out', style({ opacity: 1, transform: 'translateX(0)' }))
          ])
        ], { optional: true })
      ])
    ]),
    trigger('messageSlide', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(-10px)' }),
        animate('200ms ease-out', style({ opacity: 1, transform: 'translateY(0)' }))
      ])
    ])
  ]
})
export class AgentCommunicationPanelComponentR1 implements OnChanges {
  @Input() communications: AgentCommunication[] = [];
  @Input() agents: Agent[] = [];
  @Output() messageSelected = new EventEmitter<InterAgentMessage>();

  viewMode: 'timeline' | 'threads' | 'network' = 'timeline';
  recentMessages: InterAgentMessage[] = [];
  messageThreads: MessageThread[] = [];
  messageStats: { label: string; value: number }[] = [];

  // Network visualization
  networkWidth = 400;
  networkHeight = 300;
  networkNodes: any[] = [];
  networkConnections: any[] = [];

  private agentColors: Record<string, string> = {
    'MASTER_ORCHESTRATOR': 'orchestrator',
    'ANOMALY_SENTINEL': 'sentinel',
    'FORENSIC_INVESTIGATOR': 'investigator',
    'RECOVERY_STRATEGIST': 'strategist',
    'DEPENDENCY_MAPPER': 'mapper',
    'COMPLIANCE_GUARDIAN': 'guardian',
    'EXECUTION_CONTROLLER': 'controller',
    'VALIDATION_AUDITOR': 'auditor'
  };

  private agentHexColors: Record<string, string> = {
    'MASTER_ORCHESTRATOR': '#1E40AF',
    'ANOMALY_SENTINEL': '#EF4444',
    'FORENSIC_INVESTIGATOR': '#8B5CF6',
    'RECOVERY_STRATEGIST': '#10B981',
    'DEPENDENCY_MAPPER': '#F59E0B',
    'COMPLIANCE_GUARDIAN': '#EC4899',
    'EXECUTION_CONTROLLER': '#06B6D4',
    'VALIDATION_AUDITOR': '#6366F1'
  };

  private agentIcons: Record<string, string> = {
    'MASTER_ORCHESTRATOR': 'hub',
    'ANOMALY_SENTINEL': 'radar',
    'FORENSIC_INVESTIGATOR': 'search',
    'RECOVERY_STRATEGIST': 'psychology',
    'DEPENDENCY_MAPPER': 'account_tree',
    'COMPLIANCE_GUARDIAN': 'verified_user',
    'EXECUTION_CONTROLLER': 'play_circle',
    'VALIDATION_AUDITOR': 'fact_check'
  };

  get totalMessages(): number {
    return this.communications.reduce((sum, comm) => sum + comm.messages.length, 0);
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['communications'] || changes['agents']) {
      this.processMessages();
      this.calculateStats();
      this.buildNetworkGraph();
    }
  }

  private processMessages(): void {
    // Flatten all messages and sort by timestamp
    this.recentMessages = this.communications
      .flatMap(comm => comm.messages)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 20);

    // Build threads
    const threadMap = new Map<string, MessageThread>();
    this.communications.forEach(comm => {
      comm.messages.forEach(msg => {
        const threadId = msg.threadId || msg.id;
        if (!threadMap.has(threadId)) {
          threadMap.set(threadId, {
            id: threadId,
            messages: [],
            participants: [],
            topic: msg.subject,
            isExpanded: false
          });
        }
        const thread = threadMap.get(threadId)!;
        thread.messages.push(msg);
        if (!thread.participants.includes(msg.fromAgentName)) {
          thread.participants.push(msg.fromAgentName);
        }
      });
    });
    this.messageThreads = Array.from(threadMap.values())
      .sort((a, b) => b.messages.length - a.messages.length);
  }

  private calculateStats(): void {
    const allMessages = this.communications.flatMap(c => c.messages);
    const broadcasts = allMessages.filter(m => m.toAgentId === 'BROADCAST').length;
    const acknowledged = allMessages.filter(m => m.acknowledged).length;
    const urgent = allMessages.filter(m => m.priority === 'URGENT' || m.priority === 'HIGH').length;

    this.messageStats = [
      { label: 'Total', value: allMessages.length },
      { label: 'Broadcasts', value: broadcasts },
      { label: 'Acknowledged', value: acknowledged },
      { label: 'High Priority', value: urgent }
    ];
  }

  private buildNetworkGraph(): void {
    if (this.agents.length === 0) return;

    const centerX = this.networkWidth / 2;
    const centerY = this.networkHeight / 2;
    const radius = Math.min(centerX, centerY) - 50;

    // Create nodes
    this.networkNodes = this.agents.map((agent, i) => {
      const angle = (i / this.agents.length) * Math.PI * 2 - Math.PI / 2;
      const msgCount = this.communications
        .flatMap(c => c.messages)
        .filter(m => m.fromAgentId === agent.id).length;

      return {
        id: agent.id,
        x: centerX + Math.cos(angle) * radius,
        y: centerY + Math.sin(angle) * radius,
        radius: 18 + Math.min(msgCount * 2, 12),
        color: this.agentHexColors[agent.role] || '#6B7280',
        shortName: agent.name.split(' ').pop(),
        messageCount: msgCount
      };
    });

    // Create connections
    const connectionMap = new Map<string, number>();
    this.communications.flatMap(c => c.messages).forEach(msg => {
      if (msg.toAgentId !== 'BROADCAST') {
        const key = [msg.fromAgentId, msg.toAgentId].sort().join('-');
        connectionMap.set(key, (connectionMap.get(key) || 0) + 1);
      }
    });

    this.networkConnections = [];
    connectionMap.forEach((count, key) => {
      const [id1, id2] = key.split('-');
      const node1 = this.networkNodes.find(n => n.id === id1);
      const node2 = this.networkNodes.find(n => n.id === id2);
      if (node1 && node2) {
        this.networkConnections.push({
          x1: node1.x,
          y1: node1.y,
          x2: node2.x,
          y2: node2.y,
          weight: Math.min(1 + count, 5),
          color: '#94A3B8'
        });
      }
    });
  }

  getAgentColor(role: string): string {
    return this.agentColors[role] || 'default';
  }

  getAgentHexColor(role: string): string {
    return this.agentHexColors[role] || '#6B7280';
  }

  getAgentIcon(role: string): string {
    return this.agentIcons[role] || 'smart_toy';
  }

  formatRole(role: string): string {
    return role.split('_').map(w => w.charAt(0) + w.slice(1).toLowerCase()).join(' ');
  }

  formatMessageType(type: string): string {
    return type.split('_').join(' ');
  }

  formatTime(date: Date): string {
    const d = new Date(date);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  }

  toggleThread(thread: MessageThread): void {
    thread.isExpanded = !thread.isExpanded;
  }
}
