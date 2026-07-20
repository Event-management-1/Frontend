import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ToastComponent } from './toast.component';
import { ToastService } from '../../services/toast.service';

describe('ToastComponent', () => {
  let component: ToastComponent;
  let fixture: ComponentFixture<ToastComponent>;
  let toastService: ToastService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ToastComponent],
      providers: [ToastService]
    }).compileComponents();

    fixture = TestBed.createComponent(ToastComponent);
    component = fixture.componentInstance;
    toastService = TestBed.inject(ToastService);
    fixture.detectChanges();
  });

  it('should create the ToastComponent', () => {
    expect(component).toBeTruthy();
  });

  it('should display active toasts from ToastService', () => {
    toastService.show('Test toast message', 'success');
    fixture.detectChanges();
    expect(toastService.toasts().length).toBeGreaterThan(0);
    expect(toastService.toasts()[0].message).toBe('Test toast message');
  });
});
