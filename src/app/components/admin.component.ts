import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService } from '@app/services/product.service';
import { Product } from '@app/models/product.model';
import { AuthService } from '@app/services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="max-w-7xl mx-auto px-4 px-8 py-12">
      <div class="flex justify-between items-center mb-12">
        <h1 class="text-3xl" style="font-weight: 800;">Administrar Modelos</h1>
        <button (click)="showForm.set(true)" class="btn-primary">
          Añadir Nuevo Modelo
        </button>
      </div>

      <!-- Formulario para añadir/editar -->
      <div *ngIf="showForm()" style="position: fixed; inset: 0; background: rgba(0,0,0,0.5); backdrop-filter: blur(4px); z-index: 100; display: flex; align-items: center; justify-center; padding: 1rem;">
        <div class="card" style="max-width: 42rem; width: 100%; padding: 2rem; position: relative; max-height: 90vh; overflow-y: auto;">
          <button (click)="closeForm()" style="position: absolute; top: 1rem; right: 1rem; background: none; border: none; font-size: 1.5rem; cursor: pointer; color: #9ca3af;">&times;</button>
          
          <h2 style="font-size: 1.5rem; font-weight: 700; margin-bottom: 1.5rem;">{{ editingId ? 'Editar Modelo' : 'Nuevo Modelo AR' }}</h2>
          
          <form (submit)="onSubmit()" style="display: flex; flex-direction: column; gap: 1rem;">
            <div>
              <label style="display: block; font-size: 0.875rem; font-weight: 600; margin-bottom: 0.25rem;">Nombre</label>
              <input type="text" [(ngModel)]="currentProduct.nombre" name="nombre" required class="form-input">
            </div>
            <div>
              <label style="display: block; font-size: 0.875rem; font-weight: 600; margin-bottom: 0.25rem;">Descripción</label>
              <textarea [(ngModel)]="currentProduct.descripcion" name="descripcion" required class="form-input" style="height: 6rem; resize: vertical;"></textarea>
            </div>
            <div style="display: grid; grid-template-cols: 1fr 1fr; gap: 1rem;">
              <div>
                <label style="display: block; font-size: 0.875rem; font-weight: 600; margin-bottom: 0.25rem;">Imagen (JPG/PNG)</label>
                <input type="file" (change)="onFileChange($event, 'image')" accept="image/*" style="font-size: 0.75rem;">
              </div>
              <div>
                <label style="display: block; font-size: 0.875rem; font-weight: 600; margin-bottom: 0.25rem;">Modelo 3D (.glb)</label>
                <input type="file" (change)="onFileChange($event, 'model')" accept=".glb" style="font-size: 0.75rem;">
              </div>
            </div>
            
            <div style="display: flex; justify-content: flex-end; gap: 0.75rem; margin-top: 1rem;">
              <button type="button" (click)="closeForm()" style="padding: 0.5rem 1.5rem; background: white; border: 1px solid #d1d5db; border-radius: 0.5rem; cursor: pointer;">Cancelar</button>
              <button type="submit" [disabled]="loading()" class="btn-primary">
                {{ loading() ? 'Guardando...' : 'Guardar Modelo' }}
              </button>
            </div>
          </form>
        </div>
      </div>

      <!-- Lista de modelos -->
      <div class="card" style="overflow-x: auto;">
        <table style="width: 100%; border-collapse: collapse; text-align: left;">
          <thead style="background: #f9fafb;">
            <tr>
              <th style="padding: 1rem; border-bottom: 1px solid #e5e7eb; font-size: 0.75rem; text-transform: uppercase; color: #6b7280;">Modelo</th>
              <th style="padding: 1rem; border-bottom: 1px solid #e5e7eb; font-size: 0.75rem; text-transform: uppercase; color: #6b7280;">Descripción</th>
              <th style="padding: 1rem; border-bottom: 1px solid #e5e7eb; font-size: 0.75rem; text-transform: uppercase; color: #6b7280; text-align: right;">Acciones</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let p of products()" style="border-bottom: 1px solid #f3f4f6;">
              <td style="padding: 1rem; display: flex; align-items: center; gap: 1rem;">
                <div style="width: 2.5rem; height: 2.5rem; background: #f3f4f6; border-radius: 0.5rem; overflow: hidden; border: 1px solid #e5e7eb;">
                  <img [src]="p.imagen" alt="" style="width: 100%; height: 100%; object-fit: cover;">
                </div>
                <span style="font-weight: 600;">{{ p.nombre }}</span>
              </td>
              <td style="padding: 1rem; color: #4b5563; font-size: 0.875rem;">
                <div style="max-width: 20rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">{{ p.descripcion }}</div>
              </td>
              <td style="padding: 1rem; text-align: right;">
                <button (click)="onEdit(p)" class="nav-link" style="padding: 0; font-size: 0.875rem; font-weight: 600;">Editar</button>
                <button (click)="onDelete(p.id!)" style="color: #ef4444; border: none; background: none; cursor: pointer; margin-left: 1rem; font-size: 0.875rem; font-weight: 600;">Eliminar</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class AdminComponent implements OnInit {
  public productService = inject(ProductService);
  public authService = inject(AuthService);
  public router = inject(Router);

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
      if (!this.editingId && (!this.selectedImg || !this.selectedModel)) {
        alert('Por favor selecciona tanto una imagen como un modelo 3D.');
        return;
      }

      if (this.editingId) {
        await this.productService.updateProduct(this.editingId, this.currentProduct);
      } else {
        await this.productService.createProduct(this.currentProduct, this.selectedImg!, this.selectedModel!);
      }
      this.closeForm();
      await this.loadProducts();
    } catch (err: any) {
      console.error('Error detallado:', err);
      alert('Error al guardar: ' + (err.message || 'Error desconocido'));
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
