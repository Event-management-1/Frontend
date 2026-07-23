import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { EventReqs } from '../models/event.model';

@Injectable({
  providedIn: 'root'
})
export class EventService {
  private apiUrl = 'http://localhost:8080/api/events';
  events = signal<EventReqs[]>([]);

  constructor(private http: HttpClient) {
    this.loadEvents();
  }

  loadEvents() {
    this.http.get<EventReqs[]>(this.apiUrl).pipe(
      catchError(() => of([]))
    ).subscribe({
      next: (data) => this.events.set(data || []),
      error: () => this.events.set([])
    });
  }

  async saveEvent(event: EventReqs): Promise<EventReqs> {
    try {
      const saved = await firstValueFrom(
        this.http.post<EventReqs>(this.apiUrl, event).pipe(
          catchError(() => {
            const mockSaved: EventReqs = {
              ...event,
              id: event.id || 'evt-' + Date.now()
            };
            return of(mockSaved);
          })
        )
      );
      this.events.update(list => [...list, saved]);
      return saved;
    } catch (err) {
      const fallback: EventReqs = {
        ...event,
        id: 'evt-' + Date.now()
      };
      this.events.update(list => [...list, fallback]);
      return fallback;
    }
  }

  async updateEventStatus(eventId: string, status: string): Promise<void> {
    try {
      await firstValueFrom(
        this.http.put(`${this.apiUrl}/${eventId}/status`, { status }).pipe(
          catchError(() => of(null))
        )
      );
      this.events.update(list => list.map(evt => evt.id === eventId ? { ...evt, status } : evt));
    } catch {
      this.events.update(list => list.map(evt => evt.id === eventId ? { ...evt, status } : evt));
    }
  }

  getEvents() {
    return this.events;
  }
}

