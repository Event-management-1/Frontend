import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { FinalQuote } from '../models/quote.model';

@Injectable({
  providedIn: 'root'
})
export class QuoteService {
  private apiUrl = 'http://localhost:8080/api/quotes';
  quotes = signal<FinalQuote[]>([]);

  constructor(private http: HttpClient) {
    this.loadQuotes();
  }

  loadQuotes() {
    this.http.get<FinalQuote[]>(this.apiUrl).subscribe({
      next: (data) => this.quotes.set(data),
      error: (err) => console.error('Error loading quotes', err)
    });
  }

  async createQuoteFromNegotiation(
    supplierId: string,
    supplierName: string,
    category: string,
    originalPrice: number,
    negotiatedPrice: number
  ): Promise<FinalQuote> {
    const payload = { supplierId, supplierName, category, originalPrice, negotiatedPrice };
    const quote = await firstValueFrom(
      this.http.post<FinalQuote>(this.apiUrl, payload)
    );
    this.loadQuotes();
    return quote;
  }

  getQuotes() {
    return this.quotes;
  }

  async updateQuoteStatus(quoteId: string, status: 'accepted' | 'rejected'): Promise<void> {
    await firstValueFrom(
      this.http.put(`${this.apiUrl}/${quoteId}/status`, { status })
    );
    this.loadQuotes();
  }
}

