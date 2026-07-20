import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { CreateEventComponent } from './create-event.component';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';

describe('CreateEventComponent', () => {
  let component: CreateEventComponent;
  let fixture: ComponentFixture<CreateEventComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CreateEventComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(CreateEventComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create CreateEventComponent', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize form with empty values and invalid status', () => {
    expect(component.eventForm).toBeDefined();
    expect(component.eventForm.valid).toBeFalse();
  });

  it('should validate form and call onSubmit when valid', fakeAsync(() => {
    component.eventForm.setValue({
      name: 'Grand Wedding',
      type: 'Wedding',
      location: 'Grand Ballroom',
      date: '2026-12-01',
      guestsCount: 200,
      budget: 500000,
      requirements: 'Need catering and photography services.'
    });
    expect(component.eventForm.valid).toBeTrue();

    component.onSubmit();
    tick(2000);
  }));
});
