export interface Message {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: Date;
}

export interface ChatSession {
  supplierId: string;
  supplierName: string;
  supplierCategory: string;
  messages: Message[];
  currentNegotiatedPrice: number;
  originalPrice: number;
  isCompleted: boolean;
}
