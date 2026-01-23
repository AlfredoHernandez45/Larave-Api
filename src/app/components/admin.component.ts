import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../services/product.service';
import { Product } from '../models/product.model';
import { AuthService } from '../services/auth.service';
import { Router } from '@angular/router';

@Component({
    selector: 'app-admin',
    standalone: true,
    imports: [CommonModule, FormsModule],
    template: `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div class="flex justify-between items-center mb-8">
        <h1 class="text-3xl font-bold text-gray-900">Administrar Modelos</h1>
        <button (click)="showForm.set(true)" class="bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 transition-shadow shadow-md">
          Añadir Nuevo Modelo
        </button>
      </div>

      <!-- Formulario para añadir/editar -->
      <div *ngIf="showForm()" class="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <div class="bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-8 relative max-h-[90vh] overflow-y-auto">
          <button (click)="closeForm()" class="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
            <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
          
          <h2 class="text-2xl font-bold mb-6 italic text-gray-800">{{ editingId ? 'Editar Modelo' : 'Nuevo Modelo AR' }}</h2>
          
          <form (submit)="onSubmit()" class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Nombre</label>
              <input type="text" [(ngModel)]="currentProduct.nombre" name="nombre" required class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none">
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
              <textarea [(ngModel)]="currentProduct.descripcion" name="descripcion" required class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none h-24"></textarea>
            </div>
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Imagen (JPG/PNG)</label>
                <input type="file" (change)="onFileChange($event, 'image')" accept="image/*" class="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100">
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Modelo 3D (.glb)</label>
                <input type="file" (change)="onFileChange($event, 'model')" accept=".glb" class="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-purple-50 file:text-purple-700 hover:file:bg-purple-100">
              </div>
            </div>
            
            <div class="pt-4 flex justify-end space-x-3">
              <button type="button" (click)="closeForm()" class="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-medium">Cancelar</button>
              <button type="submit" [disabled]="loading()" class="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 shadow-md font-medium disabled:opacity-50">
                {{ loading() ? 'Guardando...' : 'Guardar Modelo' }}
              </button>
            </div>
          </form>
        </div>
      </div>

      <!-- Lista de modelos -->
      <div class="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Modelo</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Descripción</th>
              <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr *ngFor="let p of products()">
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="flex items-center">
                  <div class="h-10 w-10 flex-shrink-0 bg-gray-100 rounded-lg overflow-hidden border border-gray-200">
                    <img [src]="p.imagen" alt="" class="h-full w-full object-cover">
                  </div>
                  <div class="ml-4">
                    <div class="text-sm font-medium text-gray-900">{{ p.nombre }}</div>
                  </div>
                </div>
              </td>
              <td class="px-6 py-4">
                <div class="text-sm text-gray-500 line-clamp-1 max-w-xs">{{ p.descripcion }}</div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                <button (click)="onEdit(p)" class="text-indigo-600 hover:text-indigo-900 mr-4">Editar</button>
                <button (click)="onDelete(p.id!)" class="text-red-600 hover:text-red-900">Eliminar</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class AdminComponent implements OnInit {
    private productService = inject(ProductService);
    private authService = inject(AuthService);
    private router = inject(Router);

    products = signal<Product[]>([]);
    showForm = signal(false);
    loading = signal(false);
    editingId: number | null = null;

    currentProduct: Product = this.resetProduct();
    selectedImg: File | null = null;
    selectedModel: File | null = null;

    async ngOnInit() {
        if (!this.authService.isAuthenticated) {
            this.router.navigate(['/login']);
            return;
        }
        await this.loadProducts();
    }

    async loadProducts() {
        const { data } = await this.productService.getProducts();
        if (data) this.products.set(data);
    }

    onFileChange(event: any, type: 'image' | 'model') {
        const file = event.target.files[0];
        if (type === 'image') this.selectedImg = file;
        else this.selectedModel = file;
    }

    onEdit(product: Product) {
        this.editingId = product.id!;
        this.currentProduct = { ...product };
        this.showForm.set(true);
    }

    async onDelete(id: number) {
        if (confirm('¿Estás seguro de eliminar este modelo?')) {
            await this.productService.deleteProduct(id);
            await this.loadProducts();
        }
    }

    async onSubmit() {
        this.loading.set(true);
        try {
            if (this.editingId) {
                await this.productService.updateProduct(this.editingId, this.currentProduct);
            } else {
                await this.productService.createProduct(this.currentProduct, this.selectedImg!, this.selectedModel!);
            }
            this.closeForm();
            await this.loadProducts();
        } finally {
            this.loading.set(false);
        }
    }

    closeForm() {
        this.showForm.set(false);
        this.editingId = null;
        this.currentProduct = this.resetProduct();
        this.selectedImg = null;
        this.selectedModel = null;
    }

    private resetProduct(): Product {
        return { nombre: '', descripcion: '', imagen: '', modelo: '' };
    }
}
