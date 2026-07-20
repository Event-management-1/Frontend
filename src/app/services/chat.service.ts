import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { ChatSession, Message } from '../models/chat.model';

const DEFAULT_SUPPLIERS_MAP: { [id: string]: { name: string; category: string; price: number } } = {
  '1': { name: 'Crystal Palace Ballroom', category: 'Venue', price: 250000 },
  '2': { name: 'Gourmet Feast Caterers', category: 'Catering', price: 75000 },
  '3': { name: 'Vivid Memories Photography', category: 'Photography', price: 60000 },
  '4': { name: 'Floral Fantasy Decors', category: 'Decoration', price: 110000 },
  '5': { name: 'Beat Drop Sound & DJ', category: 'DJ', price: 45000 }
};

@Injectable({
  providedIn: 'root'
})
export class ChatService {
  private apiUrl = 'http://localhost:8080/api/chats';
  activeSessions = signal<{ [supplierId: string]: ChatSession }>({});

  constructor(private http: HttpClient) {}

  async getOrCreateSession(supplierId: string): Promise<ChatSession> {
    const currSessions = this.activeSessions();
    if (currSessions[supplierId]) {
      return currSessions[supplierId];
    }

    try {
      const session = await firstValueFrom(
        this.http.get<ChatSession>(`${this.apiUrl}/${supplierId}`).pipe(
          catchError(() => of(this.createLocalFallbackSession(supplierId)))
        )
      );
      this.activeSessions.update(curr => ({
        ...curr,
        [supplierId]: session
      }));
      return session;
    } catch (err) {
      const fallback = this.createLocalFallbackSession(supplierId);
      this.activeSessions.update(curr => ({
        ...curr,
        [supplierId]: fallback
      }));
      return fallback;
    }
  }

  async sendMessage(supplierId: string, text: string): Promise<void> {
    try {
      const updatedSession = await firstValueFrom(
        this.http.post<ChatSession>(`${this.apiUrl}/${supplierId}/message`, { text }).pipe(
          catchError(() => of(this.processLocalMessageResponse(supplierId, text)))
        )
      );
      this.activeSessions.update(curr => ({
        ...curr,
        [supplierId]: updatedSession
      }));
    } catch (err) {
      const updated = this.processLocalMessageResponse(supplierId, text);
      this.activeSessions.update(curr => ({
        ...curr,
        [supplierId]: updated
      }));
    }
  }

  private createLocalFallbackSession(supplierId: string): ChatSession {
    const info = DEFAULT_SUPPLIERS_MAP[supplierId] || {
      name: 'Vetted Event Partner',
      category: 'Event Services',
      price: 100000
    };

    const initialMessage: Message = {
      id: 'msg-init-' + Date.now(),
      sender: 'ai',
      text: `Hello! I am NegotiateAI assistant representing ${info.name}. Standard rate is ₹${info.price.toLocaleString('en-IN')}. How can I assist you with custom packages or discount requests today?`,
      timestamp: new Date()
    };

    return {
      supplierId,
      supplierName: info.name,
      supplierCategory: info.category,
      originalPrice: info.price,
      currentNegotiatedPrice: info.price,
      isCompleted: false,
      messages: [initialMessage]
    };
  }

  private processLocalMessageResponse(supplierId: string, userText: string): ChatSession {
    const existing = this.activeSessions()[supplierId] || this.createLocalFallbackSession(supplierId);
    
    const userMsg: Message = {
      id: 'msg-user-' + Date.now(),
      sender: 'user',
      text: userText,
      timestamp: new Date()
    };

    const userMsgCount = existing.messages.filter(m => m.sender === 'user').length + 1;
    let discountPct = 0.05; // 5% default initial offer
    if (userMsgCount === 2) discountPct = 0.10; // 10%
    if (userMsgCount >= 3) discountPct = 0.15; // 15% max

    const newPrice = Math.round(existing.originalPrice * (1 - discountPct));
    const savingsAmount = existing.originalPrice - newPrice;

    let aiText = `I analyzed your request for ${existing.supplierName}. I can approve a ${Math.round(discountPct * 100)}% AI discount, reducing your rate to ₹${newPrice.toLocaleString('en-IN')} (Saving ₹${savingsAmount.toLocaleString('en-IN')}).`;

    if (discountPct >= 0.15) {
      aiText += ` This is the maximum 15% discount limit unlocked for your booking. Click "View Final Quote" above to lock in this price!`;
    }

    const aiMsg: Message = {
      id: 'msg-ai-' + Date.now(),
      sender: 'ai',
      text: aiText,
      timestamp: new Date()
    };

    return {
      ...existing,
      currentNegotiatedPrice: newPrice,
      messages: [...existing.messages, userMsg, aiMsg]
    };
  }
}

