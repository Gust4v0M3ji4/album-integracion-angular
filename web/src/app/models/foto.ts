export type Rol = 'admin' | 'usuario';

export interface Usuario {
  id: number;
  nombre: string;
  email: string;
  rol: Rol;
}

export interface Etiqueta { id: number; texto: string; }

export interface Foto {
  id: number;
  titulo: string;
  descripcion: string | null;
  calificacion: number;
  ruta: string;
  etiquetas: Etiqueta[];
  autor: Usuario | null;
}

export interface Pagina<T> { data: T[]; total: number; page: number; limit: number; }

export interface FiltrosFotos {
  q?: string;
  etiqueta?: string;
  page?: number;
  limit?: number;
  orden?: 'asc' | 'desc';
}
