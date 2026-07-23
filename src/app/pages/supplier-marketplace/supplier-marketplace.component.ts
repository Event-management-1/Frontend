import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { SidebarComponent } from '../../components/sidebar/sidebar.component';
import { SupplierService } from '../../services/supplier.service';
import { Supplier } from '../../models/supplier.model';

@Component({
  selector: 'app-supplier-marketplace',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, SidebarComponent],
  templateUrl: './supplier-marketplace.component.html',
  styleUrls: ['./supplier-marketplace.component.css']
})
export class SupplierMarketplaceComponent implements OnInit {
  suppliers: Supplier[] = [];
  categories = ['Venue', 'Catering', 'Photography', 'Decoration', 'DJ'];

  // Filters state
  selectedCategory = '';
  maxPrice = 500000;
  minRating = 0;
  searchQuery = '';

  constructor(
    private supplierService: SupplierService,
    private router: Router
  ) {}

  ngOnInit() {
    this.applyFilters();
  }

  applyFilters() {
    this.supplierService.filterSuppliers(
      this.selectedCategory,
      0,
      this.maxPrice,
      this.minRating,
      this.searchQuery
    ).subscribe(data => {
      this.suppliers = data;
    });
  }

  resetFilters() {
    this.selectedCategory = '';
    this.maxPrice = 500000;
    this.minRating = 0;
    this.searchQuery = '';
    this.applyFilters();
  }

  onNegotiate(supplierId: string) {
    this.router.navigate(['/chat', supplierId]);
  }
}
