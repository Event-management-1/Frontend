import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SupplierDetailsComponent } from './supplier-details.component';
import { provideRouter, ActivatedRoute } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { of } from 'rxjs';

describe('SupplierDetailsComponent', () => {
  let component: SupplierDetailsComponent;
  let fixture: ComponentFixture<SupplierDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SupplierDetailsComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: ActivatedRoute,
          useValue: {
            paramMap: of(new Map([['id', '1']]))
          }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(SupplierDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create SupplierDetailsComponent', () => {
    expect(component).toBeTruthy();
  });

  it('should set active image', () => {
    component.setActiveImage('https://example.com/image.jpg');
    expect(component.activeImage).toBe('https://example.com/image.jpg');
  });

  it('should handle onBookNow', () => {
    spyOn((component as any).toastService, 'show');
    component.onBookNow();
    expect((component as any).toastService.show).toHaveBeenCalled();
  });
});
