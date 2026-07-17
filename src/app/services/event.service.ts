import { Injectable, signal } from '@angular/core';
import { EventReqs } from '../models/event.model';

@Injectable({
  providedIn: 'root'
})
export class EventService {
  events = signal<EventReqs[]>([
    {
      id: 'e1',
      name: 'Grand Royal Wedding',
      type: 'Wedding',
      location: 'Downtown City Center',
      date: '2026-12-18',
      guestsCount: 350,
      budget: 500000,
      requirements: 'Requires premium catering, floral decoration, sound system, photography, and a large indoor stage.',
      generatedReqsText: 'AI Requirements Vector: CATEGORY: [Venue, Decoration, Photography, Catering, DJ] | HEADCOUNT: 350 | BUDGET: 500,000 | STYLE: Premium/Traditional. Critical keywords extracted: premium, floral, stage, sound.'
    }
  ]);

  saveEvent(event: EventReqs) {
    const newEvent = { ...event, id: 'e' + (this.events().length + 1) };
    this.events.update(curr => [newEvent, ...curr]);
    return newEvent;
  }

  getEvents() {
    return this.events;
  }
}
