import { Injectable, signal } from '@angular/core';
import { FinalQuote } from '../models/quote.model';

@Injectable({
  providedIn: 'root'
})
export class QuoteService {
  quotes = signal<FinalQuote[]>([
    {
      id: 'q1',
      supplierId: '1',
      supplierName: 'Crystal Palace Ballroom',
      supplierCategory: 'Venue',
      originalPrice: 250000,
      negotiatedPrice: 212500,
      savings: 37500,
      gst: 38250,
      grandTotal: 250750,
      status: 'pending',
      date: '2026-07-16'
    }
  ]);

  createQuoteFromNegotiation(
    supplierId: string,
    supplierName: string,
    category: string,
    originalPrice: number,
    negotiatedPrice: number
  ): FinalQuote {
    const existing = this.quotes().find(
      q => q.supplierId === supplierId && q.status === 'pending'
    );
    if (existing) {
      // Update price if negotiated further
      existing.negotiatedPrice = negotiatedPrice;
      existing.savings = originalPrice - negotiatedPrice;
      existing.gst = Math.round(negotiatedPrice * 0.18);
      existing.grandTotal = negotiatedPrice + existing.gst;
      this.quotes.update(curr => [...curr]);
      return existing;
    }

    const savings = originalPrice - negotiatedPrice;
    const gst = Math.round(negotiatedPrice * 0.18);
    const grandTotal = negotiatedPrice + gst;

    const newQuote: FinalQuote = {
      id: 'q' + (this.quotes().length + 1),
      supplierId,
      supplierName,
      supplierCategory: category,
      originalPrice,
      negotiatedPrice,
      savings,
      gst,
      grandTotal,
      status: 'pending',
      date: new Date().toISOString().split('T')[0]
    };

    this.quotes.update(curr => [newQuote, ...curr]);
    return newQuote;
  }

  getQuotes() {
    return this.quotes;
  }

  updateQuoteStatus(quoteId: string, status: 'accepted' | 'rejected') {
    this.quotes.update(curr =>
      curr.map(q => (q.id === quoteId ? { ...q, status } : q))
    );
  }
}
