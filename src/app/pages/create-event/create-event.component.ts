import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { SidebarComponent } from '../../components/sidebar/sidebar.component';
import { EventService } from '../../services/event.service';
import { ToastService } from '../../services/toast.service';
import { LoadingService } from '../../services/loading.service';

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

  constructor(
    private fb: FormBuilder,
    private eventService: EventService,
    private toastService: ToastService,
    private loadingService: LoadingService,
    private router: Router
  ) {
    this.eventForm = this.fb.group({
      name: ['', Validators.required],
      type: ['', Validators.required],
      location: ['', Validators.required],
      date: ['', Validators.required],
      guestsCount: ['', [Validators.required, Validators.min(1)]],
      budget: ['', [Validators.required, Validators.min(100)]],
      requirements: ['', [Validators.required, Validators.minLength(10)]]
    });
  }

  onSubmit() {
    if (this.eventForm.valid) {
      this.loadingService.show();
      const formValue = this.eventForm.value;

      // Simulate AI analysis and requirement token vectors generation
      setTimeout(async () => {
        const generatedReqsText = `AI Analysis: Extracting constraints... Categories matched: [Venue, Catering, Photography]. Headcount: ${formValue.guestsCount}. Budget Constraint: ₹${formValue.budget.toLocaleString('en-IN')}. Focus keywords found in user input. Requirements successfully vectorized!`;
        
        const savedEvent = await this.eventService.saveEvent({
          ...formValue,
          generatedReqsText
        });

        this.loadingService.hide();
        this.toastService.show('Event created & requirements successfully analyzed by NegotiateAI!', 'success');
        this.router.navigate(['/marketplace']);
      }, 1800);
    } else {
      this.toastService.show('Please complete the form before generating requirements.', 'warning');
    }
  }
}
