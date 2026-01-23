import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProductService } from '../../services/product.service';
import { Product } from '../../models/product.model';

@Component({
    selector: 'app-home',
    standalone: true,
    imports: [CommonModule],
    template: `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div class="text-center mb-12">
        <h1 class="text-4xl font-extrabold text-gray-900 sm:text-5xl">
          Visualiza Modelos 3D en <span class="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">Realidad Aumentada</span>
        </h1>
        <p class="mt-4 text-xl text-gray-600 max-w-2xl mx-auto">
          Explora nuestra colección de modelos e interactúa con ellos en tu entorno.
        </p>
      </div>

      <div *ngIf="loading()" class="flex justify-center py-20">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>

      <div *ngIf="!loading() && products().length === 0" class="text-center py-20 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
        <p class="text-gray-500 text-lg text-center">No hay modelos disponibles todavía.</p>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        <div *ngFor="let product of products()" class="group bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100 flex flex-col">
          <div class="h-64 overflow-hidden bg-gray-100 relative">
            <img [src]="product.imagen" [alt]="product.nombre" class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110">
            <div class="absolute inset-0 bg-black/5 group-hover:bg-black/0 transition-colors"></div>
          </div>
          <div class="p-6 flex-grow">
            <h3 class="text-xl font-bold text-gray-900 mb-2">{{ product.nombre }}</h3>
            <p class="text-gray-600 line-clamp-2 text-sm mb-4">{{ product.descripcion }}</p>
            <div class="flex items-center justify-between mt-auto">
              <span class="text-xs text-gray-400">Modelo AR disponible</span>
              <a [href]="product.modelo" target="_blank" class="bg-indigo-50 text-indigo-700 px-4 py-2 rounded-lg font-semibold hover:bg-indigo-100 transition-colors">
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
