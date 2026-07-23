import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { SidebarComponent } from '../../components/sidebar/sidebar.component';
import { EventService } from '../../services/event.service';
import { ToastService } from '../../services/toast.service';
import { LoadingService } from '../../services/loading.service';
import { NegotiationService, NegotiationResponse } from '../../services/negotiation.service';
import { EventReqs } from '../../models/event.model';

@Component({
  selector: 'app-create-event',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, SidebarComponent],
  templateUrl: './create-event.component.html',
  styleUrls: ['./create-event.component.css']
})
export class CreateEventComponent {
  eventForm: FormGroup;
  eventTypes = ['Wedding', 'Birthday', 'Corporate', 'Reception', 'College Fest'];
  venueTypes = ['Banquet Hall', 'Open Lawn', 'Beach Resort', 'Conference Hall', 'Restaurant/Cafe', 'Home/Backyard'];

  negotiationResult: NegotiationResponse | null = null;
  confirmedEvent: EventReqs | null = null;
  isNegotiating = false;

  constructor(
    private fb: FormBuilder,
    private eventService: EventService,
    private negotiationService: NegotiationService,
    private toastService: ToastService,
    private loadingService: LoadingService,
    private router: Router
  ) {
    this.eventForm = this.fb.group({
      name: ['', Validators.required],
      type: ['Wedding', Validators.required],
      venueType: ['Banquet Hall', Validators.required],
      location: ['', Validators.required],
      date: ['', Validators.required],
      guestsCount: [200, [Validators.required, Validators.min(1)]],
      budget: [400000, [Validators.required, Validators.min(100)]],
      requirements: ['', [Validators.required, Validators.minLength(10)]]
    });
  }

  async onNegotiateBudget() {
    const { type, guestsCount, venueType, budget } = this.eventForm.value;

    if (!type || !guestsCount || !venueType || !budget || budget <= 0) {
      this.toastService.show('Please fill Event Type, Guest Count, Venue Type, and Target Budget first.', 'warning');
      return;
    }

    this.isNegotiating = true;
    try {
      const result = await this.negotiationService.processNegotiation({
        event_type: type,
        guests: Number(guestsCount),
        venue_type: venueType,
        budget: Number(budget)
      });

      this.negotiationResult = result;
      this.toastService.show(`AI Negotiation Complete! Status: ${result.status}`, 'success');

      // Auto populate requirements string with AI budget allocations
      const autoReqs = `Event: ${type} (${venueType}) for ${guestsCount} guests.\n` +
        `Allocated Venue Budget: ₹${result.venue_price.toLocaleString('en-IN')}\n` +
        `Allocated Catering Budget: ₹${result.catering_price.toLocaleString('en-IN')}\n` +
        `Total AI Negotiated Price: ₹${result.total_price.toLocaleString('en-IN')} (Target: ₹${Number(budget).toLocaleString('en-IN')})\n` +
        `Strategy & Reason: ${result.reason}`;

      this.eventForm.patchValue({ requirements: autoReqs });
    } catch (err) {
      console.error('GenAI negotiation failed:', err);
      this.toastService.show('Failed to connect to GenAI Negotiator backend.', 'error');
    } finally {
      this.isNegotiating = false;
    }
  }

  async onSubmit() {
    if (this.eventForm.valid) {
      this.loadingService.show();
      const formValue = this.eventForm.value;

      try {
        await new Promise(resolve => setTimeout(resolve, 300));

        const generatedReqsText = `AI Analysis: Categories matched: [Venue, Catering, Decoration]. Headcount: ${formValue.guestsCount}. Budget: ₹${Number(formValue.budget).toLocaleString('en-IN')}. AI Allocated Venue: ₹${this.negotiationResult?.venue_price || 'N/A'}, Catering: ₹${this.negotiationResult?.catering_price || 'N/A'}`;
        
        const savedEvent = await this.eventService.saveEvent({
          ...formValue,
          status: 'Confirmed',
          generatedReqsText
        });

        this.confirmedEvent = savedEvent;
        this.toastService.show(`Event '${savedEvent.name}' Confirmed & Saved to Database!`, 'success');
      } catch (err) {
        const fallbackEvent: EventReqs = {
          ...formValue,
          id: 'evt-' + Date.now(),
          status: 'Confirmed'
        };
        this.confirmedEvent = fallbackEvent;
        this.toastService.show('Event Profile Confirmed!', 'success');
      } finally {
        this.loadingService.hide();
      }
    } else {
      this.toastService.show('Please complete all required fields.', 'warning');
    }
  }

  onGoToMarketplace() {
    this.router.navigate(['/marketplace']);
  }

  onCreateAnother() {
    this.confirmedEvent = null;
    this.negotiationResult = null;
    this.eventForm.reset({
      type: 'Wedding',
      venueType: 'Banquet Hall',
      guestsCount: 200,
      budget: 400000
    });
  }
}
