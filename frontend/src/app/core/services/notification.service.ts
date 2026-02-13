import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private readonly unreadCountSubject = new BehaviorSubject<number>(3);

  getUnreadCount(): Observable<number> {
    return this.unreadCountSubject.asObservable();
  }

  setUnreadCount(count: number): void {
    this.unreadCountSubject.next(Math.max(0, count));
  }
}
