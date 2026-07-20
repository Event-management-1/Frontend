import { Component, OnInit, ElementRef, ViewChild, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { SidebarComponent } from '../../components/sidebar/sidebar.component';
import { ChatService } from '../../services/chat.service';
import { QuoteService } from '../../services/quote.service';
import { SupplierService } from '../../services/supplier.service';
import { ToastService } from '../../services/toast.service';
import { ChatSession, Message } from '../../models/chat.model';

export interface PricePoint {
  round: number;
  label: string;
  price: number;
  savings: number;
  x: number;
  y: number;
}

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
  
  // View mode: 'split' (default desktop), 'chat', or 'chart'
  activeViewMode: 'split' | 'chat' | 'chart' = 'split';

  // Past active chats list
  chatHistoryList: { id: string; name: string; preview: string; category: string }[] = [];

  // Suggested bargaining quick chips
  suggestedQuestions = [
    'Can I get a discount?',
    'What is your final budget offer?',
    'What facilities can you exclude to lower price?',
    'Generate final quote!'
  ];

  // AI Chart & Analytics Metrics
  pricePoints: PricePoint[] = [];
  svgLinePath = '';
  svgAreaPath = '';
  totalSavings = 0;
  savingsPercentage = 0;
  bargainProgress = 0;
  minPriceFloor = 0;
  aiRecommendationText = '';
  aiSentimentStatus: 'Initial' | 'Negotiating' | 'Favorable' | 'Max Savings Reached' = 'Initial';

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

  async loadChatSession() {
    try {
      this.session = await this.chatService.getOrCreateSession(this.supplierId);
      this.loadHistoryList();
      this.calculateChartMetrics();
    } catch (e) {
      this.toastService.show('Failed to open negotiation session.', 'error');
      this.router.navigate(['/marketplace']);
    }
  }

  loadHistoryList() {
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
    this.session = this.chatService.activeSessions()[this.supplierId] || this.session;
    this.calculateChartMetrics();
    this.scrollToBottom();
  }

  onSuggestedChip(questionText: string) {
    this.userMessageText = questionText;
    this.onSend();
  }

  async onViewFinalQuote() {
    if (!this.session) return;
    
    const quote = await this.quoteService.createQuoteFromNegotiation(
      this.session.supplierId,
      this.session.supplierName,
      this.session.supplierCategory,
      this.session.originalPrice,
      this.session.currentNegotiatedPrice
    );

    this.toastService.show('Final quote successfully computed!', 'success');
    this.router.navigate(['/quote', quote.id]);
  }

  setViewMode(mode: 'split' | 'chat' | 'chart') {
    this.activeViewMode = mode;
  }

  onMockAction(action: string) {
    this.toastService.show(`Simulation Notice: ${action} input has been activated in mockup.`, 'info');
  }

  private scrollToBottom(): void {
    try {
      if (this.scrollContainer && this.scrollContainer.nativeElement) {
        this.scrollContainer.nativeElement.scrollTop = this.scrollContainer.nativeElement.scrollHeight;
      }
    } catch (err) {}
  }

  // --- AI Chart & Analytics Computation ---
  calculateChartMetrics() {
    if (!this.session) return;

    const original = this.session.originalPrice || 10000;
    const current = this.session.currentNegotiatedPrice || original;
    this.minPriceFloor = Math.round(original * 0.85); // 15% max discount
    
    this.totalSavings = Math.max(0, original - current);
    this.savingsPercentage = Math.round((this.totalSavings / original) * 100);
    
    const maxDiscountRange = original - this.minPriceFloor;
    this.bargainProgress = maxDiscountRange > 0 
      ? Math.min(100, Math.round((this.totalSavings / maxDiscountRange) * 100))
      : 0;

    // AI Sentiment status
    if (this.savingsPercentage === 0) {
      this.aiSentimentStatus = 'Initial';
      this.aiRecommendationText = 'Ask the AI for a initial 5% discount or special package offer.';
    } else if (this.savingsPercentage > 0 && this.savingsPercentage < 15) {
      this.aiSentimentStatus = 'Negotiating';
      this.aiRecommendationText = 'Good progress! Ask to exclude unnecessary facilities to reach up to 15% total savings.';
    } else if (this.savingsPercentage >= 15) {
      this.aiSentimentStatus = 'Max Savings Reached';
      this.aiRecommendationText = 'You have unlocked the maximum 15% AI discount! Click "View Final Quote" to lock this deal.';
    } else {
      this.aiSentimentStatus = 'Favorable';
      this.aiRecommendationText = 'Price is favorable. Confirm details and lock in the deal.';
    }

    // Extract price trajectory points
    const pointsRaw: { round: number; label: string; price: number }[] = [];
    pointsRaw.push({ round: 0, label: 'Standard Rate', price: original });

    // Parse messages to find price drops mentioned or infer intermediate points
    let currentExtract = original;
    let roundCounter = 1;

    if (this.session.messages) {
      for (const msg of this.session.messages) {
        if (msg.sender === 'ai') {
          const matches = msg.text.match(/₹\s*([\d,]+)/g);
          if (matches && matches.length > 0) {
            const rawVal = matches[0].replace(/[^\d]/g, '');
            const parsed = parseInt(rawVal, 10);
            if (parsed > 0 && parsed <= original && parsed !== currentExtract) {
              currentExtract = parsed;
              pointsRaw.push({
                round: roundCounter++,
                label: `Round ${roundCounter - 1}`,
                price: currentExtract
              });
            }
          }
        }
      }
    }

    // Ensure current price is the latest point if not already
    if (pointsRaw[pointsRaw.length - 1].price !== current) {
      pointsRaw.push({
        round: pointsRaw.length,
        label: 'Current Offer',
        price: current
      });
    }

    // Map points into SVG coordinate box (width: 500, height: 200)
    const svgWidth = 500;
    const svgHeight = 200;
    const paddingX = 40;
    const paddingTop = 30;
    const paddingBottom = 40;

    const minP = this.minPriceFloor * 0.95;
    const maxP = original * 1.05;
    const priceRange = maxP - minP || 1;

    const numPoints = pointsRaw.length;
    const stepX = (svgWidth - 2 * paddingX) / Math.max(1, numPoints - 1);

    this.pricePoints = pointsRaw.map((pt, idx) => {
      const x = paddingX + idx * stepX;
      const ratio = (pt.price - minP) / priceRange;
      const y = (svgHeight - paddingBottom) - ratio * (svgHeight - paddingTop - paddingBottom);
      return {
        ...pt,
        savings: original - pt.price,
        x: Math.round(x),
        y: Math.round(y)
      };
    });

    // Generate SVG path strings
    if (this.pricePoints.length === 1) {
      const p = this.pricePoints[0];
      this.svgLinePath = `M ${p.x - 20},${p.y} L ${p.x + 20},${p.y}`;
      this.svgAreaPath = `M ${p.x - 20},${p.y} L ${p.x + 20},${p.y} L ${p.x + 20},${svgHeight - paddingBottom} L ${p.x - 20},${svgHeight - paddingBottom} Z`;
    } else {
      let linePath = `M ${this.pricePoints[0].x},${this.pricePoints[0].y}`;
      for (let i = 0; i < this.pricePoints.length - 1; i++) {
        const p1 = this.pricePoints[i];
        const p2 = this.pricePoints[i + 1];
        const cx = (p1.x + p2.x) / 2;
        linePath += ` C ${cx},${p1.y} ${cx},${p2.y} ${p2.x},${p2.y}`;
      }
      this.svgLinePath = linePath;

      const firstPt = this.pricePoints[0];
      const lastPt = this.pricePoints[this.pricePoints.length - 1];
      const bottomY = svgHeight - paddingBottom;
      this.svgAreaPath = `${linePath} L ${lastPt.x},${bottomY} L ${firstPt.x},${bottomY} Z`;
    }
  }
}
