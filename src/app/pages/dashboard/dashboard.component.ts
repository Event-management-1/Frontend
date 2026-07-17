import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SidebarComponent } from '../../components/sidebar/sidebar.component';
import { AuthService } from '../../services/auth.service';
import { EventService } from '../../services/event.service';
import { QuoteService } from '../../services/quote.service';
import { ChatService } from '../../services/chat.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, SidebarComponent],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent {
  totalSavings = 0;
  activeEventsCount = 0;
  pendingQuotesCount = 0;
  activeChatsCount = 0;

  constructor(
    public authService: AuthService,
    private eventService: EventService,
    private quoteService: QuoteService,
    private chatService: ChatService
  ) {
    this.calculateStats();
  }

  calculateStats() {
    // Read list counts from services
    const events = this.eventService.getEvents()();
    this.activeEventsCount = events.length;

    const quotes = this.quoteService.getQuotes()();
    this.pendingQuotesCount = quotes.filter(q => q.status === 'pending').length;
    this.totalSavings = quotes
      .filter(q => q.status === 'accepted')
      .reduce((sum, q) => sum + q.savings, 0);

    const chats = this.chatService.activeSessions();
    this.activeChatsCount = Object.keys(chats).filter(key => !chats[key].isCompleted).length;
  }
}
