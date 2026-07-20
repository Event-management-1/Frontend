import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { SidebarComponent } from '../../components/sidebar/sidebar.component';
import { QuoteService } from '../../services/quote.service';
import { ToastService } from '../../services/toast.service';
import { FinalQuote } from '../../models/quote.model';

@Component({
  selector: 'app-final-quote',
  standalone: true,
  imports: [CommonModule, RouterLink, SidebarComponent],
  templateUrl: './final-quote.component.html',
  styleUrls: ['./final-quote.component.css']
})
export class FinalQuoteComponent implements OnInit {
  quote: FinalQuote | undefined;
  showConfetti = false;
  confettiBlocks: number[] = [];

  constructor(
    private route: ActivatedRoute,
    private quoteService: QuoteService,
    private toastService: ToastService,
    private router: Router
  ) {}

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.quote = this.quoteService.getQuotes()().find(q => q.id === id);
      }
    });

    // Seed confetti index items for drawing
    this.confettiBlocks = Array.from({ length: 40 }, (_, idx) => idx);
  }

  async onAcceptQuote() {
    if (!this.quote) return;

    await this.quoteService.updateQuoteStatus(this.quote.id, 'accepted');
    this.showConfetti = true;
    this.toastService.show(`Booking Quote Accepted! Savings of ₹${this.quote.savings.toLocaleString('en-IN')} locked in.`, 'success', 5000);

    setTimeout(() => {
      this.showConfetti = false;
      this.router.navigate(['/dashboard']);
    }, 4000);
  }

  async onRejectQuote() {
    if (!this.quote) return;

    await this.quoteService.updateQuoteStatus(this.quote.id, 'rejected');
    this.toastService.show('Quote rejected. Re-opening negotiation chat.', 'warning');
    this.router.navigate(['/chat', this.quote.supplierId]);
  }

  onDownloadPDF() {
    if (typeof window !== 'undefined') {
      this.toastService.show('Opening print dialog. Select "Save as PDF" to download your quote invoice.', 'info');
      setTimeout(() => {
        window.print();
      }, 500);
    }
  }
}
