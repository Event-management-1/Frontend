import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SupplierMarketplaceComponent } from './supplier-marketplace.component';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';

describe('SupplierMarketplaceComponent', () => {
  let component: SupplierMarketplaceComponent;
  let fixture: ComponentFixture<SupplierMarketplaceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SupplierMarketplaceComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(SupplierMarketplaceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create SupplierMarketplaceComponent', () => {
    expect(component).toBeTruthy();
  });

  it('should apply and reset filters', () => {
    component.selectedCategory = 'Venue';
    component.maxPrice = 150000;
    component.minRating = 4.5;
    component.searchQuery = 'Grand';

    component.applyFilters();
    expect(component.suppliers).toBeDefined();

    component.resetFilters();
    expect(component.selectedCategory).toBe('');
    expect(component.maxPrice).toBe(300000);
    expect(component.minRating).toBe(0);
    expect(component.searchQuery).toBe('');
  });
});
