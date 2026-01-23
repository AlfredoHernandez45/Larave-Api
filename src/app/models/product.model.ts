export interface Product {
    id?: number;
    nombre: string;
    descripcion: string;
    imagen: string; // URL in storage
    modelo: string; // URL in storage
    latitude?: number;
    longitude?: number;
    created_at?: string;
}
