import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LandingPageComponent } from './landing-page.component';
import { provideRouter } from '@angular/router';

describe('LandingPageComponent', () => {
  let component: LandingPageComponent;
  let fixture: ComponentFixture<LandingPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LandingPageComponent],
      providers: [provideRouter([])]
    }).compileComponents();

    fixture = TestBed.createComponent(LandingPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create LandingPageComponent', () => {
    expect(component).toBeTruthy();
  });

  it('should validate contact form properly', () => {
    expect(component.contactForm.valid).toBeFalse();

    component.contactForm.setValue({
      name: 'John Doe',
      email: 'john@example.com',
      message: 'Hello, I need assistance with an upcoming event.'
    });

    expect(component.contactForm.valid).toBeTrue();

    component.onSubmit();
    expect(component.contactForm.get('name')?.value).toBeFalsy();
  });
});
