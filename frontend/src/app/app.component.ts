import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="app-shell">
      <aside class="sidebar">
        <a class="brand" routerLink="/">
          <span class="brand-mark">SP</span>
          <span>StockPilot</span>
        </a>
        <nav>
          <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">Dashboard</a>
          <a routerLink="/products" routerLinkActive="active">Products</a>
        </nav>
        <div class="sidebar-note">
          <strong>Portfolio project</strong>
          <span>Angular + Spring Boot</span>
        </div>
      </aside>
      <main class="main-content">
        <router-outlet />
      </main>
    </div>
  `
})
export class AppComponent {}
