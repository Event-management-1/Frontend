import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { SidebarComponent } from '../../components/sidebar/sidebar.component';
import { SupplierService } from '../../services/supplier.service';
import { Supplier } from '../../models/supplier.model';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-supplier-details',
  standalone: true,
  imports: [CommonModule, RouterLink, SidebarComponent],
  templateUrl: './supplier-details.component.html',
  styleUrls: ['./supplier-details.component.css']
})
export class SupplierDetailsComponent implements OnInit {
  supplier: Supplier | undefined;
  activeImage = '';

  constructor(
    private route: ActivatedRoute,
    private supplierService: SupplierService,
    private toastService: ToastService,
    private router: Router
  ) {}

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.supplierService.getSupplierById(id).subscribe(supplier => {
          this.supplier = supplier;
          if (this.supplier) {
            this.activeImage = this.supplier.image;
          }
        });
      }
    });
  }

  setActiveImage(imgUrl: string) {
    this.activeImage = imgUrl;
  }

  onBookNow() {
    this.toastService.show(
      'Notice: Direct booking is disabled. We highly recommend starting a negotiation with our Conversational AI to unlock savings of up to 15%!',
      'info',
      5000
    );
  }

  onStartNegotiation() {
    if (this.supplier) {
      this.router.navigate(['/chat', this.supplier.id]);
    }
  }
}
