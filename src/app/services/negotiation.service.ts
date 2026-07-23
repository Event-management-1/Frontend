import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom, of } from 'rxjs';
import { catchError } from 'rxjs/operators';

export interface NegotiationRequest {
  event_type: string;
  guests: number;
  venue_type: string;
  budget: number;
}

export interface NegotiationResponse {
  venue_price: number;
  catering_price: number;
  total_price: number;
  status: string;
  reason: string;
  negotiation_rounds: number;
}

export interface NegotiationRecord {
  id: number;
  eventType: string;
  guests: number;
  venueType: string;
  budget: number;
  venuePrice: number;
  cateringPrice: number;
  totalPrice: number;
  status: string;
  reason: string;
  negotiationRounds: number;
  createdAt: string;
}

@Injectable({
  providedIn: 'root'
})
export class NegotiationService {
  private apiUrl = 'http://localhost:8080/api/negotiate';

  constructor(private http: HttpClient) {}

  async processNegotiation(request: NegotiationRequest): Promise<NegotiationResponse> {
    try {
      return await firstValueFrom(
        this.http.post<NegotiationResponse>(this.apiUrl, request).pipe(
          catchError(() => {
            return of(this.calculateFallbackNegotiation(request));
          })
        )
      );
    } catch {
      return this.calculateFallbackNegotiation(request);
    }
  }

  async getAllNegotiations(): Promise<NegotiationRecord[]> {
    try {
      return await firstValueFrom(
        this.http.get<NegotiationRecord[]>(this.apiUrl).pipe(
          catchError(() => of([]))
        )
      );
    } catch {
      return [];
    }
  }

  private calculateFallbackNegotiation(req: NegotiationRequest): NegotiationResponse {
    let baseVenue = 350000;
    if (req.venue_type === 'Open Lawn') baseVenue = 280000;
    else if (req.venue_type === 'Beach Resort') baseVenue = 450000;
    else if (req.venue_type === 'Conference Hall') baseVenue = 200000;
    else if (req.venue_type === 'Restaurant/Cafe') baseVenue = 15000;
    else if (req.venue_type === 'Home/Backyard') baseVenue = 1000;

    // Scale down venue base rate proportionally for low guests if it's a major venue type
    if (req.venue_type !== 'Home/Backyard' && req.venue_type !== 'Restaurant/Cafe') {
      if (req.guests < 100) {
        const scale = Math.max(0.15, req.guests / 100.0);
        baseVenue = baseVenue * scale;
      }
    }

    // Adjust if customer's budget is very tight
    if (baseVenue > req.budget && req.budget > 0) {
      if (req.venue_type === 'Home/Backyard') {
        baseVenue = Math.min(baseVenue, req.budget * 0.2); // Venue takes 20% max of budget
      } else if (req.venue_type === 'Restaurant/Cafe') {
        baseVenue = Math.min(baseVenue, req.budget * 0.4); // Venue takes 40% max of budget
      } else {
        baseVenue = Math.min(baseVenue, req.budget * 0.6); // Venue takes 60% max of budget
      }
      // Don't let it go below a physical minimum
      if (req.venue_type === 'Home/Backyard') baseVenue = Math.max(baseVenue, 500);
      else if (req.venue_type === 'Restaurant/Cafe') baseVenue = Math.max(baseVenue, 3000);
      else baseVenue = Math.max(baseVenue, 10000);
    }

    let perHead = 600;
    if (req.event_type === 'Corporate') perHead = 850;
    else if (req.event_type === 'Birthday') perHead = 450;

    // If budget per head is low, scale down perHead
    const budgetPerHead = req.guests > 0 ? (req.budget / req.guests) : 1000;
    if (budgetPerHead < perHead) {
      // Adjust per head down, but keep a realistic floor
      perHead = Math.max(150, Math.min(perHead, budgetPerHead * 0.7)); // catering takes 70% of budget max
    }

    let rounds = 1;
    let venuePrice = baseVenue;
    let cateringPrice = perHead * req.guests;
    let totalPrice = venuePrice + cateringPrice;

    let status = 'In Progress';
    let reason = '';

    if (totalPrice <= req.budget) {
      status = 'Accepted';
      reason = `Negotiated successfully within budget! Total: ₹${totalPrice.toLocaleString('en-IN')} <= Budget: ₹${req.budget.toLocaleString('en-IN')}`;
    } else {
      rounds = 2;
      venuePrice = baseVenue * 0.92;
      cateringPrice = (perHead * 0.90) * req.guests;
      totalPrice = venuePrice + cateringPrice;

      if (totalPrice <= req.budget) {
        status = 'Accepted';
        reason = `Negotiated successfully within budget! Total: ₹${totalPrice.toLocaleString('en-IN')} <= Budget: ₹${req.budget.toLocaleString('en-IN')} (Savings: ₹${(req.budget - totalPrice).toLocaleString('en-IN')})`;
      } else {
        rounds = 3;
        venuePrice = baseVenue * 0.86;
        cateringPrice = (perHead * 0.85) * req.guests;
        totalPrice = venuePrice + cateringPrice;

        if (totalPrice <= req.budget) {
          status = 'Accepted';
          reason = `Negotiated successfully within budget after 3 rounds! Total: ₹${totalPrice.toLocaleString('en-IN')} <= Budget: ₹${req.budget.toLocaleString('en-IN')}`;
        } else {
          status = 'Rejected';
          reason = `Budget exceeded after max (3) negotiation rounds. Total: ₹${totalPrice.toLocaleString('en-IN')} > Budget: ₹${req.budget.toLocaleString('en-IN')}`;
        }
      }
    }

    return {
      venue_price: Math.round(venuePrice * 100) / 100,
      catering_price: Math.round(cateringPrice * 100) / 100,
      total_price: Math.round(totalPrice * 100) / 100,
      status,
      reason,
      negotiation_rounds: rounds
    };
  }
}
