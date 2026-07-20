import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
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
    this.http.get<EventReqs[]>(this.apiUrl).subscribe({
      next: (data) => this.events.set(data),
      error: (err) => console.error('Error loading events', err)
    });
  }

  async saveEvent(event: EventReqs): Promise<EventReqs> {
    const saved = await firstValueFrom(
      this.http.post<EventReqs>(this.apiUrl, event)
    );
    this.loadEvents();
    return saved;
  }

  getEvents() {
    return this.events;
  }
}

