import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProductService } from '@app/services/product.service';
import { Product } from '@app/models/product.model';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="max-w-7xl mx-auto px-4 px-8 py-12">
      <div class="text-center mb-12">
        <h1 class="text-4xl">
          Visualiza Modelos 3D en <span class="logo-text">Realidad Aumentada</span>
        </h1>
        <p class="mt-4 text-xl text-gray-600 max-w-2xl mx-auto">
          Explora nuestra colección de modelos e interactúa con ellos en tu entorno.
        </p>
      </div>

      <div *ngIf="loading()" class="flex justify-center" style="padding: 5rem 0;">
        <div class="animate-spin"></div>
      </div>

      <div *ngIf="!loading() && products().length === 0" class="text-center" style="padding: 5rem 0; background: #f9fafb; border-radius: 1rem; border: 2px dashed #e5e7eb;">
        <p class="text-gray-600 text-xl">No hay modelos disponibles todavía.</p>
      </div>

      <div class="products-grid">
        <div *ngFor="let product of products()" class="card">
          <div class="card-img-container">
            <img [src]="product.imagen" [alt]="product.nombre" class="card-img">
          </div>
          <div class="card-content">
            <h3 style="font-size: 1.25rem; font-weight: 700; margin-bottom: 0.5rem;">{{ product.nombre }}</h3>
            <p class="text-gray-600" style="font-size: 0.875rem; margin-bottom: 1rem; height: 3rem; overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical;">{{ product.descripcion }}</p>
            <div class="flex justify-between items-center" style="margin-top: auto;">
              <span style="font-size: 0.75rem; color: #9ca3af;">Modelo AR disponible</span>
              <a [href]="product.modelo" target="_blank" class="btn-primary" style="font-size: 0.875rem;">
                Ver Modelo
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class HomeComponent implements OnInit {
  private productService = inject(ProductService);
  products = signal<Product[]>([]);
  loading = signal(true);

  async ngOnInit() {
    try {
      const { data, error } = await this.productService.getProducts();
      if (data) {
        this.products.set(data);
      }
    } finally {
      this.loading.set(false);
    }
  }
}
