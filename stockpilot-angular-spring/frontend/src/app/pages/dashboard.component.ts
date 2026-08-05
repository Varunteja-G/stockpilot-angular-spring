import { CurrencyPipe, DecimalPipe } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { InventoryService } from '../inventory.service';
import { InventoryStats, Product } from '../models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CurrencyPipe, DecimalPipe, RouterLink],
  template: `
    <header class="page-header">
      <div>
        <span class="eyebrow">Inventory control</span>
        <h1>Know what is in stock before it becomes a problem.</h1>
        <p>Monitor inventory value, reorder risk, and product availability from one dashboard.</p>
      </div>
      <a class="primary-button" routerLink="/products">Manage products</a>
    </header>

    @if (error) {
      <div class="alert">{{ error }}</div>
    }

    <section class="stats-grid">
      <article class="stat-card"><span>Total products</span><strong>{{ stats.totalProducts }}</strong></article>
      <article class="stat-card"><span>Total units</span><strong>{{ stats.totalUnits | number }}</strong></article>
      <article class="stat-card"><span>Low stock</span><strong>{{ stats.lowStockProducts }}</strong></article>
      <article class="stat-card"><span>Inventory value</span><strong>{{ stats.inventoryValue | currency }}</strong></article>
    </section>

    <section class="panel">
      <div class="panel-heading">
        <div><span class="eyebrow">Attention required</span><h2>Reorder watchlist</h2></div>
        <span class="count-badge">{{ riskProducts.length }} products</span>
      </div>
      @if (loading) {
        <div class="empty-state">Loading inventory…</div>
      } @else if (riskProducts.length === 0) {
        <div class="empty-state">All products are above their reorder threshold.</div>
      } @else {
        <div class="table-wrap">
          <table>
            <thead><tr><th>Product</th><th>SKU</th><th>Available</th><th>Reorder at</th><th>Status</th></tr></thead>
            <tbody>
              @for (product of riskProducts; track product.id) {
                <tr>
                  <td><strong>{{ product.name }}</strong><small>{{ product.category }}</small></td>
                  <td>{{ product.sku }}</td>
                  <td>{{ product.quantity }}</td>
                  <td>{{ product.reorderLevel }}</td>
                  <td><span class="stock-badge" [class.out]="product.quantity === 0">{{ product.quantity === 0 ? 'Out of stock' : 'Low stock' }}</span></td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </section>
  `
})
export class DashboardComponent implements OnInit {
  private readonly inventory = inject(InventoryService);
  stats: InventoryStats = { totalProducts: 0, lowStockProducts: 0, outOfStockProducts: 0, totalUnits: 0, inventoryValue: 0 };
  riskProducts: Product[] = [];
  loading = true;
  error = '';

  ngOnInit(): void {
    forkJoin({ stats: this.inventory.getStats(), products: this.inventory.getProducts() }).subscribe({
      next: (result: { stats: InventoryStats; products: Product[] }) => {
        const { stats, products } = result;
        this.stats = stats;
        this.riskProducts = products.filter((product: Product) => product.quantity <= product.reorderLevel);
        this.loading = false;
      },
      error: (requestError: { error?: { message?: string } }) => {
        this.error = requestError.error?.message || 'Unable to load inventory data.';
        this.loading = false;
      }
    });
  }
}
