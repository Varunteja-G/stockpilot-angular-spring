import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { InventoryStats, Product, StockAdjustment } from './models';

@Injectable({ providedIn: 'root' })
export class InventoryService {
  private readonly http = inject(HttpClient);
  private readonly productsUrl = '/api/products';

  getProducts(search = '', category = ''): Observable<Product[]> {
    let params = new HttpParams();
    if (search) params = params.set('search', search);
    if (category) params = params.set('category', category);
    return this.http.get<Product[]>(this.productsUrl, { params });
  }

  getStats(): Observable<InventoryStats> {
    return this.http.get<InventoryStats>('/api/inventory/stats');
  }

  createProduct(product: Product): Observable<Product> {
    return this.http.post<Product>(this.productsUrl, product);
  }

  updateProduct(id: number, product: Product): Observable<Product> {
    return this.http.put<Product>(`${this.productsUrl}/${id}`, product);
  }

  deleteProduct(id: number): Observable<void> {
    return this.http.delete<void>(`${this.productsUrl}/${id}`);
  }

  adjustStock(id: number, adjustment: StockAdjustment): Observable<Product> {
    return this.http.post<Product>(`${this.productsUrl}/${id}/stock`, adjustment);
  }
}
