import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { NegotiationChatComponent } from './negotiation-chat.component';
import { provideRouter, ActivatedRoute } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { of } from 'rxjs';

describe('NegotiationChatComponent', () => {
  let component: NegotiationChatComponent;
  let fixture: ComponentFixture<NegotiationChatComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NegotiationChatComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: ActivatedRoute,
          useValue: {
            paramMap: of(new Map([['id', 'sup-1']]))
          }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(NegotiationChatComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create NegotiationChatComponent', () => {
    expect(component).toBeTruthy();
  });

  it('should switch view mode', () => {
    expect(component.activeViewMode).toBe('split');
    component.setViewMode('chat');
    expect(component.activeViewMode).toBe('chat');
    component.setViewMode('chart');
    expect(component.activeViewMode).toBe('chart');
  });

  it('should calculate chart metrics on session load', fakeAsync(() => {
    component.supplierId = 'sup-1';
    component.loadChatSession();
    tick();
    expect(component.minPriceFloor).toBeDefined();
  }));
});
