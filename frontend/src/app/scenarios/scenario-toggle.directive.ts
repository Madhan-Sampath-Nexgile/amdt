import { Directive, HostListener } from '@angular/core';
import { Router } from '@angular/router';

@Directive({
  selector: '[appScenarioToggle]',
  standalone: true
})
export class ScenarioToggleDirective {
  constructor(private router: Router) {}

  @HostListener('document:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent): void {
    if ((event.ctrlKey || event.metaKey) && event.shiftKey && event.key === 'X') {
      event.preventDefault();
      const currentUrl = this.router.url;
      const match = currentUrl.match(/^\/scenario(\d+)(-r)?(\/.*)?$/);
      if (match) {
        const scenarioNum = match[1];
        const hasR = match[2];
        const rest = match[3] || '';
        const newUrl = hasR
          ? `/scenario${scenarioNum}${rest}`
          : `/scenario${scenarioNum}-r${rest}`;
        this.router.navigateByUrl(newUrl);
      }
    }
  }
}
