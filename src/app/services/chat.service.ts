import { Injectable, signal } from '@angular/core';
import { ChatSession, Message } from '../models/chat.model';
import { SupplierService } from './supplier.service';

@Injectable({
  providedIn: 'root'
})
export class ChatService {
  activeSessions = signal<{ [supplierId: string]: ChatSession }>({});

  constructor(private supplierService: SupplierService) {}

  getOrCreateSession(supplierId: string): ChatSession {
    const sessions = this.activeSessions();
    if (sessions[supplierId]) {
      return sessions[supplierId];
    }

    const supplier = this.supplierService.getSupplierById(supplierId);
    if (!supplier) {
      throw new Error(`Supplier with id ${supplierId} not found`);
    }

    const initialSession: ChatSession = {
      supplierId: supplier.id,
      supplierName: supplier.name,
      supplierCategory: supplier.category,
      messages: [
        {
          id: 'init-1',
          sender: 'ai',
          text: `Hello! I am the automated booking agent for ${supplier.name}. I see you are interested in booking us for your event. Our standard price for your requirements is ₹${supplier.price.toLocaleString('en-IN')}. How can I assist you today?`,
          timestamp: new Date()
        }
      ],
      originalPrice: supplier.price,
      currentNegotiatedPrice: supplier.price,
      isCompleted: false
    };

    this.activeSessions.update(curr => ({
      ...curr,
      [supplierId]: initialSession
    }));

    return initialSession;
  }

  sendMessage(supplierId: string, text: string): Promise<void> {
    const session = this.getOrCreateSession(supplierId);
    
    // Add user message
    const userMsg: Message = {
      id: 'msg-' + Date.now(),
      sender: 'user',
      text,
      timestamp: new Date()
    };
    
    session.messages.push(userMsg);
    this.activeSessions.update(curr => ({ ...curr, [supplierId]: { ...session } }));

    return new Promise((resolve) => {
      // Simulate typing delay
      setTimeout(() => {
        const aiResponseText = this.generateAIResponse(session, text);
        const aiMsg: Message = {
          id: 'msg-' + (Date.now() + 1),
          sender: 'ai',
          text: aiResponseText,
          timestamp: new Date()
        };
        session.messages.push(aiMsg);
        this.activeSessions.update(curr => ({ ...curr, [supplierId]: { ...session } }));
        resolve();
      }, 1000);
    });
  }

  private generateAIResponse(session: ChatSession, text: string): string {
    const lowerText = text.toLowerCase();
    const currentPrice = session.currentNegotiatedPrice;
    const originalPrice = session.originalPrice;
    const discountRate = (originalPrice - currentPrice) / originalPrice;

    // Trigger Final Quote Generation command check
    if (lowerText.includes('generate') || lowerText.includes('final quote') || lowerText.includes('accept') || lowerText.includes('deal')) {
      session.isCompleted = true;
      return `Perfect! I have locked in our negotiated price of ₹${currentPrice.toLocaleString('en-IN')}. Please click the "View Final Quote" button in the upper right header to see the invoice breakdown and lock in the booking.`;
    }

    // Bargaining Logic
    if (lowerText.includes('discount') || lowerText.includes('negotiate') || lowerText.includes('reduce') || lowerText.includes('cheaper') || lowerText.includes('expensive') || lowerText.includes('budget') || lowerText.includes('lower') || lowerText.includes('less')) {
      if (discountRate === 0) {
        // First discount: offer 5%
        const newPrice = Math.round(originalPrice * 0.95);
        session.currentNegotiatedPrice = newPrice;
        return `As a gesture of goodwill, I can offer an immediate 5% discount, bringing the price down to ₹${newPrice.toLocaleString('en-IN')}. How does this sound for your budget?`;
      } else if (discountRate < 0.10) {
        // Second discount: offer 10%
        const newPrice = Math.round(originalPrice * 0.90);
        session.currentNegotiatedPrice = newPrice;
        return `I understand you have budget constraints. Let me check with my booking coordinator... Okay! We can reduce it by 10% in total, making it ₹${newPrice.toLocaleString('en-IN')}. This would exclude premium decor custom mockups, but keeps all other features. Can we proceed?`;
      } else if (discountRate < 0.15) {
        // Third discount: final offer 15%
        const newPrice = Math.round(originalPrice * 0.85);
        session.currentNegotiatedPrice = newPrice;
        return `To help secure this event, I can apply our seasonal 15% maximum discount, making the final rate ₹${newPrice.toLocaleString('en-IN')}. This is the lowest rate we can possibly offer. If this works, type "Generate Final Quote" or "Lock Deal" to confirm.`;
      } else {
        return `We have already reduced our price to the absolute minimum of ₹${currentPrice.toLocaleString('en-IN')} (15% off). We cannot go lower without compromising service quality. Please type "Generate Final Quote" to proceed with this deal.`;
      }
    }

    // Facilities bargaining
    if (lowerText.includes('remove') || lowerText.includes('facility') || lowerText.includes('facilities') || lowerText.includes('exclude')) {
      const newPrice = Math.round(currentPrice * 0.92); // 8% off for removing facilities
      session.currentNegotiatedPrice = newPrice;
      return `If we remove some customized decoration layouts or shorten the service time by 2 hours, we can offer an additional discount. That would bring the total to ₹${newPrice.toLocaleString('en-IN')}. Let me know if you would like this modification!`;
    }

    // Default responses
    if (lowerText.includes('hello') || lowerText.includes('hi') || lowerText.includes('hey')) {
      return `Hello! How can I help you negotiate or plan your booking for ${session.supplierName}?`;
    }

    return `I hear you. Regarding the bookings for ${session.supplierName}, our team is highly sought after. We want to work with you. Would you like to ask for a discount, custom features, or should we go ahead and "Generate the Final Quote"?`;
  }
}
