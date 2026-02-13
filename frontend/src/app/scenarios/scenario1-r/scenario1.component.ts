import { Component, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-scenario1-r1',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="scenario1-container">
      <router-outlet></router-outlet>
    </div>
  `,
  styles: [`
    .scenario1-container {
      width: 100%;
      height: 100%;
    }
  `]
})
export class Scenario1R1Component {}
