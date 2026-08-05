import { CurrencyPipe } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { InventoryService } from '../inventory.service';
import { Product, StockAdjustment } from '../models';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CurrencyPipe, ReactiveFormsModule],
  template: `
    <header class="page-header compact">
      <div>
        <span class="eyebrow">Catalog operations</span>
        <h1>Products and stock</h1>
        <p>Add products, edit details, and record inventory movement.</p>
      </div>
      <button class="primary-button" (click)="openCreate()">+ Add product</button>
    </header>

    <section class="filter-panel">
      <input placeholder="Search SKU, product, or category" [value]="search" (input)="onSearch($event)">
      <select [value]="category" (change)="onCategory($event)">
        <option value="">All categories</option>
        @for (item of categories; track item) { <option [value]="item">{{ item }}</option> }
      </select>
    </section>

    @if (error) { <div class="alert">{{ error }}</div> }

    <section class="panel">
      <div class="table-wrap">
        <table>
          <thead><tr><th>Product</th><th>SKU</th><th>Price</th><th>Stock</th><th>Status</th><th></th></tr></thead>
          <tbody>
            @for (product of products; track product.id) {
              <tr>
                <td><strong>{{ product.name }}</strong><small>{{ product.category }}</small></td>
                <td>{{ product.sku }}</td>
                <td>{{ product.price | currency }}</td>
                <td>{{ product.quantity }}</td>
                <td>
                  <span class="stock-badge" [class.out]="product.quantity === 0">
                    {{ product.quantity === 0 ? 'Out of stock' : product.quantity <= product.reorderLevel ? 'Low stock' : 'Healthy' }}
                  </span>
                </td>
                <td class="row-actions">
                  <button class="text-button" (click)="openStock(product)">Stock</button>
                  <button class="text-button" (click)="openEdit(product)">Edit</button>
                  <button class="text-button danger" (click)="remove(product)">Delete</button>
                </td>
              </tr>
            } @empty {
              <tr><td colspan="6"><div class="empty-state">No products match the current filters.</div></td></tr>
            }
          </tbody>
        </table>
      </div>
    </section>

    @if (showProductForm) {
      <div class="modal-backdrop" (mousedown)="closeProductForm()">
        <section class="modal" (mousedown)="$event.stopPropagation()">
          <div class="modal-header">
            <div><span class="eyebrow">Product details</span><h2>{{ editingProduct ? 'Edit product' : 'Add product' }}</h2></div>
            <button class="icon-button" (click)="closeProductForm()">×</button>
          </div>
          <form [formGroup]="productForm" (ngSubmit)="saveProduct()" class="form-grid">
            <label>SKU<input formControlName="sku" maxlength="40"></label>
            <label>Product name<input formControlName="name" maxlength="120"></label>
            <label>Category<input formControlName="category" maxlength="80"></label>
            <div class="form-row">
              <label>Price<input type="number" min="0" step="0.01" formControlName="price"></label>
              @if (!editingProduct) { <label>Starting quantity<input type="number" min="0" formControlName="quantity"></label> }
              @else { <label>Current quantity<input [value]="editingProduct.quantity" disabled></label> }
            </div>
            <label>Reorder level<input type="number" min="0" formControlName="reorderLevel"></label>
            <label class="checkbox"><input type="checkbox" formControlName="active"> Product is active</label>
            <div class="form-actions">
              <button type="button" class="secondary-button" (click)="closeProductForm()">Cancel</button>
              <button type="submit" class="primary-button" [disabled]="productForm.invalid">Save product</button>
            </div>
          </form>
        </section>
      </div>
    }

    @if (stockProduct) {
      <div class="modal-backdrop" (mousedown)="closeStockForm()">
        <section class="modal small" (mousedown)="$event.stopPropagation()">
          <div class="modal-header">
            <div><span class="eyebrow">Inventory movement</span><h2>{{ stockProduct.name }}</h2></div>
            <button class="icon-button" (click)="closeStockForm()">×</button>
          </div>
          <p class="muted">Current stock: <strong>{{ stockProduct.quantity }}</strong></p>
          <form [formGroup]="stockForm" (ngSubmit)="saveStock()" class="form-grid">
            <label>Movement
              <select formControlName="type"><option value="IN">Stock in</option><option value="OUT">Stock out</option></select>
            </label>
            <label>Quantity<input type="number" min="1" formControlName="quantity"></label>
            <label>Note<textarea rows="3" maxlength="250" formControlName="note"></textarea></label>
            <div class="form-actions">
              <button type="button" class="secondary-button" (click)="closeStockForm()">Cancel</button>
              <button type="submit" class="primary-button" [disabled]="stockForm.invalid">Record movement</button>
            </div>
          </form>
        </section>
      </div>
    }
  `
})
export class ProductsComponent implements OnInit {
  private readonly inventory = inject(InventoryService);
  private readonly fb = inject(FormBuilder);
  products: Product[] = [];
  categories: string[] = [];
  search = '';
  category = '';
  error = '';
  showProductForm = false;
  editingProduct: Product | null = null;
  stockProduct: Product | null = null;

  productForm = this.fb.nonNullable.group({
    sku: ['', [Validators.required, Validators.maxLength(40)]],
    name: ['', [Validators.required, Validators.maxLength(120)]],
    category: ['', [Validators.required, Validators.maxLength(80)]],
    price: [0, [Validators.required, Validators.min(0)]],
    quantity: [0, [Validators.required, Validators.min(0)]],
    reorderLevel: [0, [Validators.required, Validators.min(0)]],
    active: [true]
  });

  stockForm = this.fb.nonNullable.group({
    type: ['IN' as 'IN' | 'OUT', Validators.required],
    quantity: [1, [Validators.required, Validators.min(1)]],
    note: ['']
  });

  ngOnInit(): void { this.load(); }

  load(): void {
    this.inventory.getProducts(this.search, this.category).subscribe({
      next: (products: Product[]) => {
        this.products = products;
        this.categories = [...new Set<string>(products.map((product: Product) => product.category))].sort();
      },
      error: (requestError: { error?: { message?: string } }) => this.error = requestError.error?.message || 'Unable to load products.'
    });
  }

  onSearch(event: Event): void {
    this.search = (event.target as HTMLInputElement).value;
    this.load();
  }

  onCategory(event: Event): void {
    this.category = (event.target as HTMLSelectElement).value;
    this.load();
  }

  openCreate(): void {
    this.editingProduct = null;
    this.productForm.reset({ sku: '', name: '', category: '', price: 0, quantity: 0, reorderLevel: 0, active: true });
    this.showProductForm = true;
  }

  openEdit(product: Product): void {
    this.editingProduct = product;
    this.productForm.reset(product);
    this.showProductForm = true;
  }

  closeProductForm(): void { this.showProductForm = false; this.editingProduct = null; }

  saveProduct(): void {
    if (this.productForm.invalid) return;
    const value = this.productForm.getRawValue();
    const product: Product = this.editingProduct ? { ...this.editingProduct, ...value, quantity: this.editingProduct.quantity } : value;
    const request = this.editingProduct?.id
      ? this.inventory.updateProduct(this.editingProduct.id, product)
      : this.inventory.createProduct(product);
    request.subscribe({
      next: () => { this.closeProductForm(); this.load(); },
      error: (requestError: { error?: { message?: string } }) => this.error = requestError.error?.message || 'Unable to save product.'
    });
  }

  remove(product: Product): void {
    if (!product.id || !confirm(`Delete ${product.name}?`)) return;
    this.inventory.deleteProduct(product.id).subscribe({
      next: () => this.load(),
      error: (requestError: { error?: { message?: string } }) => this.error = requestError.error?.message || 'Unable to delete product.'
    });
  }

  openStock(product: Product): void {
    this.stockProduct = product;
    this.stockForm.reset({ type: 'IN', quantity: 1, note: '' });
  }

  closeStockForm(): void { this.stockProduct = null; }

  saveStock(): void {
    if (!this.stockProduct?.id || this.stockForm.invalid) return;
    const adjustment = this.stockForm.getRawValue() as StockAdjustment;
    this.inventory.adjustStock(this.stockProduct.id, adjustment).subscribe({
      next: () => { this.closeStockForm(); this.load(); },
      error: (requestError: { error?: { message?: string } }) => this.error = requestError.error?.message || 'Unable to update stock.'
    });
  }
}
