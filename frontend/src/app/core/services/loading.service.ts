import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class LoadingService {
  private readonly loadingSubject = new BehaviorSubject<boolean>(false);
  private readonly loadingMessageSubject = new BehaviorSubject<string>('Loading...');
  private readonly loadingProgressSubject = new BehaviorSubject<number>(0);

  readonly loading$ = this.loadingSubject.asObservable();
  readonly loadingMessage$ = this.loadingMessageSubject.asObservable();
  readonly loadingProgress$ = this.loadingProgressSubject.asObservable();

  show(message: string = 'Loading...', progress: number = 0): void {
    this.loadingMessageSubject.next(message);
    this.loadingProgressSubject.next(progress);
    this.loadingSubject.next(true);
  }

  hide(): void {
    this.loadingSubject.next(false);
    this.loadingProgressSubject.next(0);
  }

  updateProgress(progress: number, message?: string): void {
    this.loadingProgressSubject.next(progress);
    if (message) {
      this.loadingMessageSubject.next(message);
    }
  }
}
