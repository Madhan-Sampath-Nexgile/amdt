import { Component, OnInit, OnDestroy, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { trigger, state, style, transition, animate } from '@angular/animations';
import { Subject, interval } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import {
  AICopilot,
  CopilotMessage,
  CopilotSuggestion,
  CopilotAction,
  ScenarioScreen,
  WorkflowPhase
} from '../../../models/agentic-system.models';

@Component({
  selector: 'app-ai-copilot-r1',
  standalone: true,
  imports: [CommonModule, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ai-copilot" [class.expanded]="isExpanded" [class.minimized]="isMinimized">
      <!-- Floating Toggle Button -->
      <button
        class="copilot-toggle"
        (click)="toggleExpand()"
        [class.has-suggestions]="pendingSuggestions.length > 0"
        [class.thinking]="copilot.status === 'THINKING'">
        <span class="copilot-icon">
          <span class="material-icons">{{ isExpanded ? 'close' : 'smart_toy' }}</span>
        </span>
        <span class="suggestion-badge" *ngIf="pendingSuggestions.length > 0 && !isExpanded">
          {{ pendingSuggestions.length }}
        </span>
        <span class="status-indicator" [class]="copilot.status.toLowerCase()"></span>
      </button>

      <!-- Copilot Panel -->
      <div class="copilot-panel" *ngIf="isExpanded" [@slideIn]>
        <!-- Header -->
        <div class="copilot-header">
          <div class="copilot-identity">
            <span class="copilot-avatar">
              <span class="material-icons">psychology</span>
            </span>
            <div class="copilot-info">
              <span class="copilot-name">{{ copilot.name }}</span>
              <span class="copilot-status" [class]="copilot.status.toLowerCase()">
                {{ getStatusText() }}
              </span>
            </div>
          </div>
          <div class="header-actions">
            <button class="action-btn" (click)="toggleProactiveMode()" [class.active]="copilot.proactiveMode">
              <span class="material-icons">{{ copilot.proactiveMode ? 'notifications_active' : 'notifications_off' }}</span>
            </button>
            <button class="action-btn" (click)="minimize()">
              <span class="material-icons">minimize</span>
            </button>
          </div>
        </div>

        <!-- Suggestions Panel -->
        <div class="suggestions-section" *ngIf="pendingSuggestions.length > 0">
          <div class="section-header">
            <span class="material-icons">lightbulb</span>
            <span>AI Suggestions</span>
            <span class="badge">{{ pendingSuggestions.length }}</span>
          </div>
          <div class="suggestions-list">
            <div
              *ngFor="let suggestion of pendingSuggestions; let i = index"
              class="suggestion-card"
              [class]="suggestion.priority.toLowerCase()"
              [@fadeIn]>
              <div class="suggestion-header">
                <span class="suggestion-type">
                  <span class="material-icons">{{ getSuggestionIcon(suggestion.type) }}</span>
                </span>
                <span class="suggestion-title">{{ suggestion.title }}</span>
                <span class="confidence-badge">{{ suggestion.confidence }}%</span>
              </div>
              <p class="suggestion-description">{{ suggestion.description }}</p>
              <div class="suggestion-actions">
                <button class="action-btn primary" *ngIf="suggestion.suggestedAction" (click)="executeAction(suggestion.suggestedAction)">
                  {{ suggestion.suggestedAction.label }}
                </button>
                <button class="action-btn secondary" (click)="dismissSuggestion(suggestion)">Dismiss</button>
              </div>
            </div>
          </div>
        </div>

        <!-- Conversation -->
        <div class="conversation-section" #conversationContainer>
          <div
            *ngFor="let message of copilot.conversationHistory"
            class="message"
            [class]="message.role.toLowerCase()">
            <div class="message-avatar">
              <span class="material-icons">
                {{ message.role === 'COPILOT' ? 'smart_toy' : message.role === 'USER' ? 'person' : 'computer' }}
              </span>
            </div>
            <div class="message-content">
              <div class="message-header">
                <span class="sender-name">{{ message.role === 'COPILOT' ? copilot.name : message.role }}</span>
                <span class="timestamp">{{ formatTime(message.timestamp) }}</span>
              </div>
              <p class="message-text" [innerHTML]="message.content"></p>
              <div class="message-actions" *ngIf="message.actions && message.actions.length > 0">
                <button
                  *ngFor="let action of message.actions"
                  class="message-action-btn"
                  (click)="executeAction(action)">
                  {{ action.label }}
                </button>
              </div>
              <div class="message-sources" *ngIf="message.sources && message.sources.length > 0">
                <span class="sources-label">Sources:</span>
                <span class="source-tag" *ngFor="let source of message.sources">{{ source }}</span>
              </div>
            </div>
          </div>

          <!-- Typing Indicator -->
          <div class="typing-indicator" *ngIf="copilot.status === 'THINKING'" [@fadeIn]>
            <div class="message-avatar">
              <span class="material-icons">psychology</span>
            </div>
            <div class="typing-dots">
              <span></span>
              <span></span>
              <span></span>
            </div>
          </div>
        </div>

        <!-- Input Section -->
        <div class="input-section">
          <div class="quick-actions">
            <button class="quick-action" (click)="askQuestion('What should I do next?')">
              <span class="material-icons">help_outline</span>
              Next step?
            </button>
            <button class="quick-action" (click)="askQuestion('Explain current status')">
              <span class="material-icons">info</span>
              Status
            </button>
            <button class="quick-action" (click)="askQuestion('Show me risks')">
              <span class="material-icons">warning</span>
              Risks
            </button>
          </div>
          <div class="input-wrapper">
            <input
              type="text"
              [(ngModel)]="userInput"
              (keyup.enter)="sendMessage()"
              placeholder="Ask the AI Copilot..."
              [disabled]="copilot.status === 'THINKING'">
            <button
              class="send-btn"
              (click)="sendMessage()"
              [disabled]="!userInput.trim() || copilot.status === 'THINKING'">
              <span class="material-icons">send</span>
            </button>
          </div>
        </div>

        <!-- Context Footer -->
        <div class="context-footer">
          <div class="context-item">
            <span class="material-icons">screen_share</span>
            <span>{{ getCurrentScreenName() }}</span>
          </div>
          <div class="context-item">
            <span class="material-icons">timeline</span>
            <span>{{ getCurrentPhaseName() }}</span>
          </div>
          <div class="context-item" [class]="copilot.currentContext.urgencyLevel.toLowerCase()">
            <span class="material-icons">priority_high</span>
            <span>{{ copilot.currentContext.urgencyLevel }}</span>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .ai-copilot {
      position: fixed;
      bottom: 24px;
      right: 24px;
      z-index: 1000;
      font-family: 'IBM Plex Sans', sans-serif;
    }

    .copilot-toggle {
      width: 60px;
      height: 60px;
      border-radius: 50%;
      background: linear-gradient(135deg, #1E40AF 0%, #3B82F6 100%);
      border: none;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 4px 20px rgba(30, 64, 175, 0.4);
      transition: all 0.3s ease;
      position: relative;
    }

    .copilot-toggle:hover {
      transform: scale(1.05);
      box-shadow: 0 6px 30px rgba(30, 64, 175, 0.5);
    }

    .copilot-toggle.thinking {
      animation: pulse 1.5s ease-in-out infinite;
    }

    @keyframes pulse {
      0%, 100% { box-shadow: 0 4px 20px rgba(30, 64, 175, 0.4); }
      50% { box-shadow: 0 4px 30px rgba(59, 130, 246, 0.8); }
    }

    .copilot-icon {
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .copilot-icon .material-icons {
      font-size: 28px;
    }

    .suggestion-badge {
      position: absolute;
      top: -4px;
      right: -4px;
      background: #EF4444;
      color: white;
      font-size: 12px;
      font-weight: 600;
      width: 22px;
      height: 22px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      animation: bounce 1s ease infinite;
    }

    @keyframes bounce {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(1.1); }
    }

    .status-indicator {
      position: absolute;
      bottom: 4px;
      right: 4px;
      width: 12px;
      height: 12px;
      border-radius: 50%;
      border: 2px solid white;
    }

    .status-indicator.idle { background: #9CA3AF; }
    .status-indicator.listening { background: #10B981; }
    .status-indicator.thinking { background: #F59E0B; animation: blink 1s ease infinite; }
    .status-indicator.responding { background: #3B82F6; }
    .status-indicator.suggesting { background: #8B5CF6; }

    @keyframes blink {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.5; }
    }

    .copilot-panel {
      position: absolute;
      bottom: 70px;
      right: 0;
      width: 400px;
      max-height: 600px;
      background: white;
      border-radius: 16px;
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15);
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }

    .copilot-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 16px;
      background: linear-gradient(135deg, #1E40AF 0%, #3B82F6 100%);
      color: white;
    }

    .copilot-identity {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .copilot-avatar {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.2);
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .copilot-info {
      display: flex;
      flex-direction: column;
    }

    .copilot-name {
      font-weight: 600;
      font-size: 14px;
    }

    .copilot-status {
      font-size: 11px;
      opacity: 0.9;
    }

    .header-actions {
      display: flex;
      gap: 8px;
    }

    .header-actions .action-btn {
      background: rgba(255, 255, 255, 0.2);
      border: none;
      width: 32px;
      height: 32px;
      border-radius: 8px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      transition: all 0.2s ease;
    }

    .header-actions .action-btn:hover {
      background: rgba(255, 255, 255, 0.3);
    }

    .header-actions .action-btn.active {
      background: rgba(255, 255, 255, 0.4);
    }

    .suggestions-section {
      background: #FEF3C7;
      border-bottom: 1px solid #FCD34D;
    }

    .section-header {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 12px 16px;
      font-size: 12px;
      font-weight: 600;
      color: #92400E;
    }

    .section-header .material-icons {
      font-size: 18px;
    }

    .section-header .badge {
      background: #F59E0B;
      color: white;
      font-size: 10px;
      padding: 2px 8px;
      border-radius: 10px;
    }

    .suggestions-list {
      max-height: 200px;
      overflow-y: auto;
      padding: 0 16px 12px;
    }

    .suggestion-card {
      background: white;
      border-radius: 8px;
      padding: 12px;
      margin-bottom: 8px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
    }

    .suggestion-card.critical {
      border-left: 3px solid #EF4444;
    }

    .suggestion-card.high {
      border-left: 3px solid #F59E0B;
    }

    .suggestion-card.medium {
      border-left: 3px solid #3B82F6;
    }

    .suggestion-card.low {
      border-left: 3px solid #10B981;
    }

    .suggestion-header {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 8px;
    }

    .suggestion-type {
      width: 24px;
      height: 24px;
      border-radius: 4px;
      background: #EEF2FF;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .suggestion-type .material-icons {
      font-size: 14px;
      color: #1E40AF;
    }

    .suggestion-title {
      flex: 1;
      font-size: 13px;
      font-weight: 600;
      color: #1F2937;
    }

    .confidence-badge {
      font-size: 11px;
      background: #E5E7EB;
      padding: 2px 6px;
      border-radius: 4px;
      color: #4B5563;
    }

    .suggestion-description {
      font-size: 12px;
      color: #6B7280;
      margin-bottom: 8px;
      line-height: 1.5;
    }

    .suggestion-actions {
      display: flex;
      gap: 8px;
    }

    .suggestion-actions .action-btn {
      font-size: 11px;
      padding: 6px 12px;
      border-radius: 6px;
      border: none;
      cursor: pointer;
      font-weight: 500;
      transition: all 0.2s ease;
    }

    .suggestion-actions .action-btn.primary {
      background: #1E40AF;
      color: white;
    }

    .suggestion-actions .action-btn.primary:hover {
      background: #1E3A8A;
    }

    .suggestion-actions .action-btn.secondary {
      background: #E5E7EB;
      color: #374151;
    }

    .suggestion-actions .action-btn.secondary:hover {
      background: #D1D5DB;
    }

    .conversation-section {
      flex: 1;
      overflow-y: auto;
      padding: 16px;
      max-height: 250px;
    }

    .message {
      display: flex;
      gap: 12px;
      margin-bottom: 16px;
    }

    .message-avatar {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .message.copilot .message-avatar {
      background: linear-gradient(135deg, #1E40AF 0%, #3B82F6 100%);
      color: white;
    }

    .message.user .message-avatar {
      background: #E5E7EB;
      color: #374151;
    }

    .message.system .message-avatar {
      background: #FEF3C7;
      color: #92400E;
    }

    .message-avatar .material-icons {
      font-size: 18px;
    }

    .message-content {
      flex: 1;
    }

    .message-header {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 4px;
    }

    .sender-name {
      font-size: 12px;
      font-weight: 600;
      color: #374151;
    }

    .timestamp {
      font-size: 10px;
      color: #9CA3AF;
    }

    .message-text {
      font-size: 13px;
      color: #1F2937;
      line-height: 1.5;
      margin: 0;
    }

    .message-actions {
      display: flex;
      gap: 8px;
      margin-top: 8px;
    }

    .message-action-btn {
      font-size: 11px;
      padding: 6px 12px;
      border-radius: 6px;
      background: #EEF2FF;
      color: #1E40AF;
      border: none;
      cursor: pointer;
      font-weight: 500;
      transition: all 0.2s ease;
    }

    .message-action-btn:hover {
      background: #1E40AF;
      color: white;
    }

    .message-sources {
      display: flex;
      align-items: center;
      gap: 6px;
      margin-top: 8px;
      flex-wrap: wrap;
    }

    .sources-label {
      font-size: 10px;
      color: #9CA3AF;
    }

    .source-tag {
      font-size: 10px;
      background: #E5E7EB;
      color: #4B5563;
      padding: 2px 6px;
      border-radius: 4px;
    }

    .typing-indicator {
      display: flex;
      gap: 12px;
      align-items: center;
    }

    .typing-dots {
      display: flex;
      gap: 4px;
    }

    .typing-dots span {
      width: 8px;
      height: 8px;
      background: #9CA3AF;
      border-radius: 50%;
      animation: typingBounce 1.4s ease-in-out infinite;
    }

    .typing-dots span:nth-child(2) {
      animation-delay: 0.2s;
    }

    .typing-dots span:nth-child(3) {
      animation-delay: 0.4s;
    }

    @keyframes typingBounce {
      0%, 80%, 100% { transform: translateY(0); }
      40% { transform: translateY(-6px); }
    }

    .input-section {
      padding: 12px 16px;
      background: #F9FAFB;
      border-top: 1px solid #E5E7EB;
    }

    .quick-actions {
      display: flex;
      gap: 8px;
      margin-bottom: 10px;
    }

    .quick-action {
      display: flex;
      align-items: center;
      gap: 4px;
      font-size: 11px;
      padding: 6px 10px;
      border-radius: 16px;
      background: white;
      border: 1px solid #E5E7EB;
      color: #374151;
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .quick-action:hover {
      background: #EEF2FF;
      border-color: #1E40AF;
      color: #1E40AF;
    }

    .quick-action .material-icons {
      font-size: 14px;
    }

    .input-wrapper {
      display: flex;
      gap: 8px;
    }

    .input-wrapper input {
      flex: 1;
      padding: 10px 14px;
      border: 1px solid #E5E7EB;
      border-radius: 24px;
      font-size: 13px;
      outline: none;
      transition: all 0.2s ease;
    }

    .input-wrapper input:focus {
      border-color: #1E40AF;
      box-shadow: 0 0 0 3px rgba(30, 64, 175, 0.1);
    }

    .send-btn {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background: #1E40AF;
      border: none;
      color: white;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s ease;
    }

    .send-btn:hover:not(:disabled) {
      background: #1E3A8A;
    }

    .send-btn:disabled {
      background: #9CA3AF;
      cursor: not-allowed;
    }

    .context-footer {
      display: flex;
      gap: 16px;
      padding: 10px 16px;
      background: #1F2937;
      color: #9CA3AF;
      font-size: 11px;
    }

    .context-item {
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .context-item .material-icons {
      font-size: 14px;
    }

    .context-item.critical { color: #EF4444; }
    .context-item.high { color: #F59E0B; }
    .context-item.normal { color: #10B981; }
    .context-item.low { color: #9CA3AF; }
  `],
  animations: [
    trigger('slideIn', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(20px) scale(0.95)' }),
        animate('200ms ease-out', style({ opacity: 1, transform: 'translateY(0) scale(1)' }))
      ]),
      transition(':leave', [
        animate('150ms ease-in', style({ opacity: 0, transform: 'translateY(20px) scale(0.95)' }))
      ])
    ]),
    trigger('fadeIn', [
      transition(':enter', [
        style({ opacity: 0 }),
        animate('200ms ease-out', style({ opacity: 1 }))
      ])
    ])
  ]
})
export class AiCopilotComponent implements OnInit, OnDestroy {
  @Input() copilot!: AICopilot;
  @Input() currentScreen: ScenarioScreen = 'TRIGGER';
  @Input() currentPhase: WorkflowPhase = 'INPUT_CONFIGURATION';

  @Output() suggestionActioned = new EventEmitter<CopilotAction>();
  @Output() messageSent = new EventEmitter<string>();
  @Output() proactiveModeChanged = new EventEmitter<boolean>();

  isExpanded = false;
  isMinimized = false;
  userInput = '';
  private destroy$ = new Subject<void>();

  get pendingSuggestions(): CopilotSuggestion[] {
    return this.copilot.suggestions.filter(s => !s.dismissed);
  }

  ngOnInit(): void {
    // Auto-expand if there are critical suggestions
    if (this.pendingSuggestions.some(s => s.priority === 'CRITICAL')) {
      this.isExpanded = true;
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  toggleExpand(): void {
    this.isExpanded = !this.isExpanded;
    this.isMinimized = false;
  }

  minimize(): void {
    this.isMinimized = true;
    this.isExpanded = false;
  }

  toggleProactiveMode(): void {
    this.copilot.proactiveMode = !this.copilot.proactiveMode;
    this.proactiveModeChanged.emit(this.copilot.proactiveMode);
  }

  getStatusText(): string {
    const statusMap: Record<string, string> = {
      'IDLE': 'Ready to assist',
      'LISTENING': 'Listening...',
      'THINKING': 'Analyzing...',
      'RESPONDING': 'Responding...',
      'SUGGESTING': 'New suggestion available'
    };
    return statusMap[this.copilot.status] || this.copilot.status;
  }

  getSuggestionIcon(type: string): string {
    const iconMap: Record<string, string> = {
      'ACTION': 'play_arrow',
      'INSIGHT': 'insights',
      'WARNING': 'warning',
      'OPTIMIZATION': 'speed',
      'LEARNING': 'school'
    };
    return iconMap[type] || 'lightbulb';
  }

  getCurrentScreenName(): string {
    const screenMap: Record<string, string> = {
      'TRIGGER': 'Configuration',
      'ORCHESTRA': 'Agent Orchestra',
      'AGENT_DETAIL': 'Agent Details',
      'APPROVAL': 'Approval Gateway',
      'EXECUTION': 'Recovery Execution',
      'RESULTS': 'Results Dashboard'
    };
    return screenMap[this.currentScreen] || this.currentScreen;
  }

  getCurrentPhaseName(): string {
    const phaseMap: Record<string, string> = {
      'INPUT_CONFIGURATION': 'Configuration',
      'AGENT_INITIALIZATION': 'Initializing',
      'CRISIS_ANALYSIS': 'Analysis',
      'STRATEGY_GENERATION': 'Strategy',
      'HUMAN_APPROVAL': 'Approval',
      'RECOVERY_EXECUTION': 'Execution',
      'VALIDATION_TESTING': 'Validation',
      'OUTPUT_GENERATION': 'Completion'
    };
    return phaseMap[this.currentPhase] || this.currentPhase;
  }

  formatTime(date: Date): string {
    const d = new Date(date);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  executeAction(action: CopilotAction): void {
    this.suggestionActioned.emit(action);
  }

  dismissSuggestion(suggestion: CopilotSuggestion): void {
    suggestion.dismissed = true;
  }

  askQuestion(question: string): void {
    this.userInput = question;
    this.sendMessage();
  }

  sendMessage(): void {
    if (!this.userInput.trim()) return;
    this.messageSent.emit(this.userInput);
    this.userInput = '';
  }
}
