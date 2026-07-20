import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { ChatSession } from '../models/chat.model';

@Injectable({
  providedIn: 'root'
})
export class ChatService {
  private apiUrl = 'http://localhost:8080/api/chats';
  activeSessions = signal<{ [supplierId: string]: ChatSession }>({});

  constructor(private http: HttpClient) {}

  async getOrCreateSession(supplierId: string): Promise<ChatSession> {
    const session = await firstValueFrom(
      this.http.get<ChatSession>(`${this.apiUrl}/${supplierId}`)
    );
    this.activeSessions.update(curr => ({
      ...curr,
      [supplierId]: session
    }));
    return session;
  }

  async sendMessage(supplierId: string, text: string): Promise<void> {
    const updatedSession = await firstValueFrom(
      this.http.post<ChatSession>(`${this.apiUrl}/${supplierId}/message`, { text })
    );
    this.activeSessions.update(curr => ({
      ...curr,
      [supplierId]: updatedSession
    }));
  }
}

