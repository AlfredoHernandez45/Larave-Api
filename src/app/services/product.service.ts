import { Injectable, inject } from '@angular/core';
import { SupabaseService } from './supabase.service';
import { Product } from '../models/product.model';

@Injectable({
    providedIn: 'root'
})
export class ProductService {
    private supabaseService = inject(SupabaseService);
    private supabase = this.supabaseService.client;

    constructor() { }

    async getProducts() {
        const { data, error } = await this.supabase
            .from('productos')
            .select('*')
            .order('created_at', { ascending: false });

        return { data, error };
    }

    async getProductById(id: number) {
        const { data, error } = await this.supabase
            .from('productos')
            .select('*')
            .eq('id', id)
            .single();

        return { data, error };
    }

    async createProduct(product: Product, imageFile?: File, modelFile?: File) {
        let imageUrl = product.imagen;
        let modelUrl = product.modelo;

        if (imageFile) {
            const fileName = `${Date.now()}_${imageFile.name}`;
            const { data, error } = await this.supabase.storage
                .from('images')
                .upload(fileName, imageFile);

            if (data) {
                imageUrl = this.supabase.storage.from('images').getPublicUrl(fileName).data.publicUrl;
            }
        }

        if (modelFile) {
            const fileName = `${Date.now()}_${modelFile.name}`;
            const { data, error } = await this.supabase.storage
                .from('models')
                .upload(fileName, modelFile);

            if (data) {
                modelUrl = this.supabase.storage.from('models').getPublicUrl(fileName).data.publicUrl;
            }
        }

        const { data, error } = await this.supabase
            .from('productos')
            .insert([{ ...product, imagen: imageUrl, modelo: modelUrl }])
            .select();

        return { data, error };
    }

    async updateProduct(id: number, product: Partial<Product>) {
        const { data, error } = await this.supabase
            .from('productos')
            .update(product)
            .eq('id', id)
            .select();

        return { data, error };
    }

    async deleteProduct(id: number) {
        const { data, error } = await this.supabase
            .from('productos')
            .delete()
            .eq('id', id);

        return { data, error };
    }
}
