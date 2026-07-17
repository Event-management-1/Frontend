import { Component, OnInit, ElementRef, ViewChild, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { SidebarComponent } from '../../components/sidebar/sidebar.component';
import { ChatService } from '../../services/chat.service';
import { QuoteService } from '../../services/quote.service';
import { SupplierService } from '../../services/supplier.service';
import { ToastService } from '../../services/toast.service';
import { ChatSession } from '../../models/chat.model';

@Component({
  selector: 'app-negotiation-chat',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, SidebarComponent],
  templateUrl: './negotiation-chat.component.html',
  styleUrls: ['./negotiation-chat.component.css']
})
export class NegotiationChatComponent implements OnInit, AfterViewChecked {
  @ViewChild('scrollContainer') private scrollContainer!: ElementRef;

  supplierId = '';
  session: ChatSession | undefined;
  userMessageText = '';
  isTyping = false;

  // Mock past active chats sidebar list
  chatHistoryList: { id: string; name: string; preview: string; category: string }[] = [];

  // Suggested bargaining quick chips
  suggestedQuestions = [
    'Can I get a discount?',
    'What is your final budget offer?',
    'What facilities can you exclude to lower price?',
    'Generate final quote!'
  ];

  constructor(
    private route: ActivatedRoute,
    private chatService: ChatService,
    private supplierService: SupplierService,
    private quoteService: QuoteService,
    private toastService: ToastService,
    private router: Router
  ) {}

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.supplierId = id;
        this.loadChatSession();
      }
    });

    this.loadHistoryList();
  }

  ngAfterViewChecked() {
    this.scrollToBottom();
  }

  loadChatSession() {
    try {
      this.session = this.chatService.getOrCreateSession(this.supplierId);
    } catch (e) {
      this.toastService.show('Failed to open negotiation session.', 'error');
      this.router.navigate(['/marketplace']);
    }
  }

  loadHistoryList() {
    // Populate left sidebar with active chat instances
    const activeChats = this.chatService.activeSessions();
    this.chatHistoryList = Object.keys(activeChats).map(key => {
      const chat = activeChats[key];
      const lastMsg = chat.messages[chat.messages.length - 1];
      return {
        id: chat.supplierId,
        name: chat.supplierName,
        category: chat.supplierCategory,
        preview: lastMsg ? lastMsg.text : 'Click to view'
      };
    });
  }

  async onSend() {
    if (!this.userMessageText.trim() || !this.session) return;

    const messageText = this.userMessageText;
    this.userMessageText = '';
    this.isTyping = true;

    await this.chatService.sendMessage(this.supplierId, messageText);
    
    this.isTyping = false;
    this.loadHistoryList();
    this.scrollToBottom();
  }

  onSuggestedChip(questionText: string) {
    this.userMessageText = questionText;
    this.onSend();
  }

  onViewFinalQuote() {
    if (!this.session) return;
    
    // Create new invoice in QuoteService
    const quote = this.quoteService.createQuoteFromNegotiation(
      this.session.supplierId,
      this.session.supplierName,
      this.session.supplierCategory,
      this.session.originalPrice,
      this.session.currentNegotiatedPrice
    );

    this.toastService.show('Final quote successfully computed!', 'success');
    this.router.navigate(['/quote', quote.id]);
  }

  onMockAction(action: string) {
    this.toastService.show(`Simulation Notice: ${action} input has been activated in mockup.`, 'info');
  }

  private scrollToBottom(): void {
    try {
      this.scrollContainer.nativeElement.scrollTop = this.scrollContainer.nativeElement.scrollHeight;
    } catch (err) {}
  }
}
