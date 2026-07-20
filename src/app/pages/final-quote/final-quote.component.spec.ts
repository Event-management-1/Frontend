import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { FinalQuoteComponent } from './final-quote.component';
import { provideRouter, ActivatedRoute } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { of } from 'rxjs';
import { QuoteService } from '../../services/quote.service';

describe('FinalQuoteComponent', () => {
  let component: FinalQuoteComponent;
  let fixture: ComponentFixture<FinalQuoteComponent>;
  let quoteService: QuoteService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FinalQuoteComponent],
      providers: [
        provideRouter([
          { path: 'dashboard', component: FinalQuoteComponent },
          { path: 'chat/:id', component: FinalQuoteComponent }
        ]),
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: ActivatedRoute,
          useValue: {
            paramMap: of(new Map([['id', 'q-1']]))
          }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(FinalQuoteComponent);
    component = fixture.componentInstance;
    quoteService = TestBed.inject(QuoteService);
    fixture.detectChanges();
  });

  it('should create FinalQuoteComponent', () => {
    expect(component).toBeTruthy();
  });

  it('should seed confetti blocks on init', () => {
    expect(component.confettiBlocks.length).toBe(40);
  });

  it('should handle quote acceptance when quote is present', fakeAsync(() => {
    component.quote = {
      id: 'q-1',
      supplierId: 's-1',
      supplierName: 'Grand Palace',
      supplierCategory: 'Venue',
      originalPrice: 200000,
      negotiatedPrice: 170000,
      savings: 30000,
      gst: 30600,
      grandTotal: 200600,
      date: new Date().toISOString(),
      status: 'pending'
    };

    spyOn(quoteService, 'updateQuoteStatus').and.returnValue(Promise.resolve());

    component.onAcceptQuote();
    tick();
    expect(component.showConfetti).toBeTrue();

    tick(4500);
    expect(component.showConfetti).toBeFalse();
  }));
});
