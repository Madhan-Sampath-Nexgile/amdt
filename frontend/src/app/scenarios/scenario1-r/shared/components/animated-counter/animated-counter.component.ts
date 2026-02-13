import { Component, ChangeDetectionStrategy, Input, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-animated-counter-r1',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="animated-counter" [class.large]="size === 'large'">
      <div class="counter-icon" *ngIf="icon">
        <span class="material-icons">{{icon}}</span>
      </div>
      <div class="counter-content">
        <div class="counter-label">{{label}}</div>
        <div class="counter-value-wrapper">
          <span class="counter-prefix" *ngIf="prefix">{{prefix}}</span>
          <span class="counter-value" [class.positive]="type === 'positive'" [class.negative]="type === 'negative'">
            {{displayValue}}
          </span>
          <span class="counter-suffix" *ngIf="suffix">{{suffix}}</span>
        </div>
        <div class="counter-subtitle" *ngIf="subtitle">{{subtitle}}</div>
      </div>
      <div class="particle-container" *ngIf="showParticles && isAnimating">
        <div class="particle" *ngFor="let p of particles" [style.left.px]="p.x" [style.top.px]="p.y"></div>
      </div>
    </div>
  `,
  styles: [`
    .animated-counter {
      background: white;
      border-radius: 12px;
      padding: 20px;
      border: 1px solid rgba(226, 232, 240, 0.8);
      display: flex;
      align-items: center;
      gap: 16px;
      position: relative;
      overflow: hidden;
      transition: all 0.3s ease;

      &:hover {
        transform: translateY(-2px);
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
      }

      &.large {
        padding: 28px;

        .counter-value {
          font-size: 36px;
        }
      }
    }

    .counter-icon {
      width: 56px;
      height: 56px;
      border-radius: 12px;
      background: var(--success-green);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;

      .material-icons {
        font-size: 28px;
        color: white;
      }
    }

    .counter-content {
      flex: 1;
    }

    .counter-label {
      font-size: 12px;
      color: rgba(100, 116, 139, 0.7);
      text-transform: uppercase;
      letter-spacing: 0.5px;
      font-weight: 600;
      margin-bottom: 6px;
    }

    .counter-value-wrapper {
      display: flex;
      align-items: baseline;
      gap: 4px;
    }

    .counter-prefix {
      font-size: 20px;
      font-weight: 600;
      color: #1e293b;
    }

    .counter-value {
      font-size: 28px;
      font-weight: 700;
      color: #1e293b;
      font-variant-numeric: tabular-nums;
      transition: all 0.5s ease;

      &.positive {
        color: #059669;
      }

      &.negative {
        color: #dc2626;
      }
    }

    .counter-suffix {
      font-size: 16px;
      font-weight: 500;
      color: rgba(100, 116, 139, 0.7);
    }

    .counter-subtitle {
      font-size: 11px;
      color: rgba(100, 116, 139, 0.6);
      margin-top: 4px;
    }

    .particle-container {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
    }

    .particle {
      position: absolute;
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: linear-gradient(135deg, #10b981 0%, #059669 100%);
      animation: particle-rise 2s ease-out forwards;
      opacity: 0;
    }

    @keyframes particle-rise {
      0% {
        opacity: 1;
        transform: translateY(0) scale(1);
      }
      100% {
        opacity: 0;
        transform: translateY(-100px) scale(0);
      }
    }
  `]
})
export class AnimatedCounterComponentR1 implements OnInit, OnDestroy {
  @Input() label: string = '';
  @Input() value: number = 0; // Alias for targetValue
  @Input() targetValue: number = 0;
  @Input() prefix: string = '';
  @Input() suffix: string = '';
  @Input() subtitle: string = '';
  @Input() icon: string = '';
  @Input() type: 'positive' | 'negative' | 'neutral' = 'neutral';
  @Input() size: 'normal' | 'large' = 'normal';
  @Input() duration: number = 2000; // Animation duration in ms
  @Input() enableParticles: boolean = false; // Alias for showParticles
  @Input() showParticles: boolean = false;
  @Input() decimals: number = 0;

  displayValue: string = '0';
  isAnimating: boolean = false;
  particles: Array<{x: number, y: number}> = [];

  private currentValue: number = 0;
  private animationInterval?: any;

  ngOnInit(): void {
    // Use 'value' if provided, otherwise use 'targetValue'
    if (this.value !== 0) {
      this.targetValue = this.value;
    }
    // Use 'enableParticles' if provided
    if (this.enableParticles) {
      this.showParticles = this.enableParticles;
    }
    this.animateToTarget();
  }

  ngOnDestroy(): void {
    if (this.animationInterval) {
      clearInterval(this.animationInterval);
    }
  }

  private animateToTarget(): void {
    this.isAnimating = true;
    const startValue = this.currentValue;
    const endValue = this.targetValue;
    const startTime = Date.now();

    if (this.showParticles) {
      this.generateParticles();
    }

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / this.duration, 1);

      // Easing function (easeOutCubic)
      const easeProgress = 1 - Math.pow(1 - progress, 3);

      this.currentValue = startValue + (endValue - startValue) * easeProgress;
      this.displayValue = this.formatValue(this.currentValue);

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        this.isAnimating = false;
      }
    };

    requestAnimationFrame(animate);
  }

  private formatValue(value: number): string {
    if (this.decimals === 0) {
      return Math.round(value).toLocaleString();
    }
    return value.toFixed(this.decimals).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  private generateParticles(): void {
    this.particles = [];
    for (let i = 0; i < 12; i++) {
      this.particles.push({
        x: Math.random() * 200,
        y: Math.random() * 80 + 20
      });
    }
  }

  public updateValue(newValue: number): void {
    this.targetValue = newValue;
    this.animateToTarget();
  }
}
