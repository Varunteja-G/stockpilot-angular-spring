import { Routes } from '@angular/router';
import { DashboardComponent } from './pages/dashboard.component';
import { ProductsComponent } from './pages/products.component';

export const routes: Routes = [
  { path: '', component: DashboardComponent, title: 'Dashboard | StockPilot' },
  { path: 'products', component: ProductsComponent, title: 'Products | StockPilot' },
  { path: '**', redirectTo: '' }
];
