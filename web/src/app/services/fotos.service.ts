import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { API_URL } from '../api.config';
import { FiltrosFotos, Foto, Pagina } from '../models/foto';

@Injectable({ providedIn: 'root' })
export class FotosService {
  private readonly http = inject(HttpClient);

  listar(filtros: FiltrosFotos = {}) {
    let params = new HttpParams()
      .set('min', 0)
      .set('max', 5)
      .set('limit', filtros.limit ?? 12)
      .set('page', filtros.page ?? 1)
      .set('orden', filtros.orden ?? 'desc');
    if (filtros.q?.trim()) params = params.set('q', filtros.q.trim());
    if (filtros.etiqueta?.trim()) params = params.set('etiqueta', filtros.etiqueta.trim());
    return this.http.get<Pagina<Foto>>(`${API_URL}/fotos`, { params });
  }

  crear(foto: Pick<Foto, 'titulo' | 'descripcion' | 'calificacion' | 'ruta'> & { etiquetas: string[] }) {
    return this.http.post<Foto>(`${API_URL}/fotos`, foto);
  }

  actualizarCalificacion(id: number, calificacion: number) {
    return this.http.patch<Foto>(`${API_URL}/fotos/${id}`, { calificacion });
  }

  eliminar(id: number) { return this.http.delete<void>(`${API_URL}/fotos/${id}`); }
}
